import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import {
  TOTAL_PREGUNTAS,
  actualizarHabilidad,
  nivelDesdeHabilidad,
  recomendacionDesdeNivel,
  seleccionarPregunta,
} from '../services/adaptive.js';
import { otorgarInsignia, otorgarInsigniasXp } from '../services/gamificacion.js';

const router = Router();
router.use(requireAuth);

async function marcarPantallasBase(usuarioId, numeros) {
  await query(
    `INSERT INTO progreso (usuario_id, pantalla_id, estado, puntaje, intentos, xp_ganado, completado_en)
     SELECT $1, id, 'completado', 100, 1, 0, NOW()
     FROM pantallas
     WHERE numero = ANY($2::int[])
     ON CONFLICT (usuario_id, pantalla_id) DO NOTHING`,
    [usuarioId, numeros],
  );
}

async function construirResultado(intentoId, usuarioId) {
  const intento = await query(
    'SELECT * FROM intentos_diagnostico WHERE id = $1 AND usuario_id = $2',
    [intentoId, usuarioId],
  );
  const fila = intento.rows[0];
  if (!fila) return null;

  const porModulo = await query(
    `SELECT p.modulo,
            count(*)::int AS total,
            count(*) FILTER (WHERE r.es_correcta)::int AS aciertos
     FROM respuestas_diagnostico r
     JOIN preguntas_diagnostico p ON p.id = r.pregunta_id
     WHERE r.intento_id = $1
     GROUP BY p.modulo
     ORDER BY p.modulo`,
    [intentoId],
  );

  return {
    intentoId: fila.id,
    aciertos: fila.aciertos,
    total: fila.total,
    puntaje: Number(fila.puntaje),
    habilidad: Number(fila.habilidad_final),
    nivel: fila.nivel_asignado,
    recomendacion: recomendacionDesdeNivel(fila.nivel_asignado),
    porModulo: porModulo.rows,
    finalizado: Boolean(fila.finalizado_en),
  };
}

async function finalizarIntento(intento, theta, aciertos, total, usuarioId) {
  const nivel = nivelDesdeHabilidad(theta);
  const puntaje = Math.round((aciertos / total) * 100);

  await query(
    `UPDATE intentos_diagnostico
     SET finalizado_en = NOW(), puntaje = $1, aciertos = $2, total = $3,
         habilidad_final = $4, nivel_asignado = $5
     WHERE id = $6`,
    [puntaje, aciertos, total, theta, nivel, intento.id],
  );

  await query('UPDATE usuarios SET diagnostico_nivel = $1, habilidad = $2 WHERE id = $3', [
    nivel,
    theta,
    usuarioId,
  ]);

  await marcarPantallasBase(usuarioId, [3, 4, 5]);
  await otorgarInsignia(usuarioId, 'diagnostico');

  const anteriores = await query(
    `SELECT count(*)::int AS cantidad
     FROM intentos_diagnostico
     WHERE usuario_id = $1 AND finalizado_en IS NOT NULL AND id <> $2`,
    [usuarioId, intento.id],
  );

  if (anteriores.rows[0].cantidad === 0) {
    const actualizado = await query(
      `UPDATE usuarios
       SET xp = xp + 60, nivel = GREATEST(1, floor((xp + 60) / 200) + 1)
       WHERE id = $1
       RETURNING *`,
      [usuarioId],
    );
    await otorgarInsigniasXp(usuarioId, actualizado.rows[0].xp);
  }

  return construirResultado(intento.id, usuarioId);
}

async function estadoIntento(intentoId, usuarioId) {
  const encontrado = await query(
    'SELECT * FROM intentos_diagnostico WHERE id = $1 AND usuario_id = $2',
    [intentoId, usuarioId],
  );
  const intento = encontrado.rows[0];
  if (!intento) return null;

  if (intento.finalizado_en) {
    return {
      finalizado: true,
      intentoId: intento.id,
      resultado: await construirResultado(intento.id, usuarioId),
    };
  }

  const respondidas = await query(
    'SELECT pregunta_id FROM respuestas_diagnostico WHERE intento_id = $1',
    [intentoId],
  );
  const ids = respondidas.rows.map((fila) => fila.pregunta_id);
  const numero = ids.length + 1;
  const pregunta = await seleccionarPregunta(numero, Number(intento.habilidad_final), ids);

  return {
    finalizado: false,
    intentoId: intento.id,
    pregunta,
    numero,
    total: TOTAL_PREGUNTAS,
    habilidad: Number(intento.habilidad_final),
  };
}

// POST /api/diagnostico/iniciar
router.post('/iniciar', async (req, res) => {
  const reiniciar = Boolean(req.body?.reiniciar);

  const abierto = await query(
    `SELECT * FROM intentos_diagnostico
     WHERE usuario_id = $1 AND finalizado_en IS NULL
     ORDER BY id DESC LIMIT 1`,
    [req.user.id],
  );

  if (abierto.rows[0] && !reiniciar) {
    const estado = await estadoIntento(abierto.rows[0].id, req.user.id);
    return res.json(estado);
  }

  if (reiniciar) {
    await query(
      'DELETE FROM intentos_diagnostico WHERE usuario_id = $1 AND finalizado_en IS NULL',
      [req.user.id],
    );
  }

  const creado = await query(
    'INSERT INTO intentos_diagnostico (usuario_id) VALUES ($1) RETURNING *',
    [req.user.id],
  );

  const pregunta = await seleccionarPregunta(1, 0, []);

  return res.status(201).json({
    finalizado: false,
    intentoId: creado.rows[0].id,
    pregunta,
    numero: 1,
    total: TOTAL_PREGUNTAS,
    habilidad: 0,
  });
});

// GET /api/diagnostico/intento/:id
router.get('/intento/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: 'Intento inválido.' });
  }

  const estado = await estadoIntento(id, req.user.id);
  if (!estado) {
    return res.status(404).json({ message: 'Intento no encontrado.' });
  }
  return res.json(estado);
});

// POST /api/diagnostico/responder
router.post('/responder', async (req, res) => {
  const intentoId = Number(req.body?.intentoId);
  const preguntaId = Number(req.body?.preguntaId);
  const opcion = Number(req.body?.opcion);

  if (!Number.isInteger(intentoId) || !Number.isInteger(preguntaId) || !Number.isInteger(opcion)) {
    return res.status(400).json({ message: 'Datos de respuesta inválidos.' });
  }

  const encontrado = await query(
    'SELECT * FROM intentos_diagnostico WHERE id = $1 AND usuario_id = $2',
    [intentoId, req.user.id],
  );
  const intento = encontrado.rows[0];

  if (!intento) {
    return res.status(404).json({ message: 'Intento no encontrado.' });
  }
  if (intento.finalizado_en) {
    return res.status(409).json({ message: 'Este intento ya finalizó.' });
  }

  const yaRespondida = await query(
    'SELECT id FROM respuestas_diagnostico WHERE intento_id = $1 AND pregunta_id = $2',
    [intentoId, preguntaId],
  );
  if (yaRespondida.rowCount) {
    return res.status(409).json({ message: 'Esta pregunta ya fue respondida.' });
  }

  const pregunta = await query(
    'SELECT * FROM preguntas_diagnostico WHERE id = $1 AND activa = TRUE',
    [preguntaId],
  );
  const fila = pregunta.rows[0];
  if (!fila) {
    return res.status(404).json({ message: 'Pregunta no encontrada.' });
  }
  if (opcion < 0 || opcion >= fila.opciones.length) {
    return res.status(400).json({ message: 'Opción fuera de rango.' });
  }

  const correcta = opcion === fila.respuesta_correcta;

  await query(
    `INSERT INTO respuestas_diagnostico
       (intento_id, pregunta_id, opcion_seleccionada, es_correcta, dificultad)
     VALUES ($1, $2, $3, $4, $5)`,
    [intentoId, preguntaId, opcion, correcta, fila.dificultad],
  );

  const theta = actualizarHabilidad(
    Number(intento.habilidad_final),
    Number(fila.dificultad),
    correcta,
  );
  const aciertos = intento.aciertos + (correcta ? 1 : 0);
  const total = intento.total + 1;

  await query(
    `UPDATE intentos_diagnostico
     SET aciertos = $1, total = $2, habilidad_final = $3
     WHERE id = $4`,
    [aciertos, total, theta, intentoId],
  );

  if (total >= TOTAL_PREGUNTAS) {
    const resultado = await finalizarIntento(intento, theta, aciertos, total, req.user.id);
    return res.json({
      correcta,
      respuestaCorrecta: fila.respuesta_correcta,
      explicacion: fila.explicacion,
      finalizado: true,
      numero: total,
      total: TOTAL_PREGUNTAS,
      resultado,
    });
  }

  const respondidas = await query(
    'SELECT pregunta_id FROM respuestas_diagnostico WHERE intento_id = $1',
    [intentoId],
  );
  const ids = respondidas.rows.map((r) => r.pregunta_id);
  const siguiente = await seleccionarPregunta(total + 1, theta, ids);

  return res.json({
    correcta,
    respuestaCorrecta: fila.respuesta_correcta,
    explicacion: fila.explicacion,
    finalizado: false,
    siguiente,
    numero: total + 1,
    total: TOTAL_PREGUNTAS,
    habilidad: theta,
  });
});

// GET /api/diagnostico/resultado/:id
router.get('/resultado/:id', async (req, res) => {
  const id = Number(req.params.id);
  const resultado = await construirResultado(id, req.user.id);
  if (!resultado) {
    return res.status(404).json({ message: 'Resultado no encontrado.' });
  }
  return res.json({ resultado });
});

// GET /api/diagnostico/estado
router.get('/estado', async (req, res) => {
  const ultimo = await query(
    `SELECT id FROM intentos_diagnostico
     WHERE usuario_id = $1 AND finalizado_en IS NOT NULL
     ORDER BY finalizado_en DESC LIMIT 1`,
    [req.user.id],
  );

  if (!ultimo.rows[0]) {
    return res.json({ resultado: null });
  }

  return res.json({ resultado: await construirResultado(ultimo.rows[0].id, req.user.id) });
});

export default router;
