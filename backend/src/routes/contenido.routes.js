import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import {
  calcularNivel,
  mapUsuario,
  obtenerSiguientePantalla,
  otorgarInsignia,
  otorgarInsigniaModulo,
  otorgarInsigniasXp,
} from '../services/gamificacion.js';

const router = Router();
router.use(requireAuth);

const TOTAL_LECCIONES = 18;

function mapPantalla(fila) {
  return {
    numero: fila.numero,
    titulo: fila.titulo,
    subtitulo: fila.subtitulo,
    tipo: fila.tipo,
    contenido: fila.contenido,
    xp: fila.xp_recompensa,
    modulo: fila.modulo_id
      ? {
          id: fila.modulo_id,
          codigo: fila.modulo_codigo,
          nombre: fila.modulo_nombre,
          icono: fila.modulo_icono,
          color: fila.modulo_color,
        }
      : null,
  };
}

async function obtenerPantalla(numero) {
  const resultado = await query(
    `SELECT pa.*, m.codigo AS modulo_codigo, m.nombre AS modulo_nombre,
            m.icono AS modulo_icono, m.color AS modulo_color
     FROM pantallas pa
     LEFT JOIN modulos m ON m.id = pa.modulo_id
     WHERE pa.numero = $1`,
    [numero],
  );
  return resultado.rows[0] || null;
}

async function estaDesbloqueada(usuario, numero) {
  if (numero === 10) {
    return usuario.diagnostico_nivel
      ? { bloqueada: false, motivo: '' }
      : { bloqueada: true, motivo: 'Completa el diagnóstico adaptativo para desbloquear el Módulo 1.' };
  }

  if (numero > 10 && numero <= 27) {
    const anterior = await query(
      `SELECT pr.estado
       FROM pantallas pa
       LEFT JOIN progreso pr ON pr.pantalla_id = pa.id AND pr.usuario_id = $1
       WHERE pa.numero = $2`,
      [usuario.id, numero - 1],
    );
    const estado = anterior.rows[0]?.estado;
    return estado === 'completado'
      ? { bloqueada: false, motivo: '' }
      : { bloqueada: true, motivo: 'Completa la pantalla anterior para desbloquear este reto.' };
  }

  if (numero === 30) {
    const anterior = await query(
      `SELECT pr.estado
       FROM pantallas pa
       LEFT JOIN progreso pr ON pr.pantalla_id = pa.id AND pr.usuario_id = $1
       WHERE pa.numero = 27`,
      [usuario.id],
    );
    return anterior.rows[0]?.estado === 'completado'
      ? { bloqueada: false, motivo: '' }
      : { bloqueada: true, motivo: 'Completa el Módulo 4 para acceder a la evaluación final.' };
  }

  return { bloqueada: false, motivo: '' };
}

function respuestaCorrecta(tipo, respuesta, correcta) {
  if (tipo === 'opcion_multiple' || tipo === 'completar') {
    return Number(respuesta) === Number(correcta);
  }

  if (tipo === 'ordenar' || tipo === 'emparejar') {
    if (!Array.isArray(respuesta) || !Array.isArray(correcta)) return false;
    return (
      respuesta.length === correcta.length &&
      respuesta.every((valor, indice) => Number(valor) === Number(correcta[indice]))
    );
  }

  if (tipo === 'codigo') {
    const limpiar = (texto) =>
      String(texto ?? '')
        .replace(/\s+/g, '')
        .replace(/["']/g, '')
        .toLowerCase();
    return limpiar(respuesta) === limpiar(correcta);
  }

  return false;
}

async function registrarProgreso(usuarioId, pantalla, puntaje, aprobado) {
  const existente = await query(
    'SELECT * FROM progreso WHERE usuario_id = $1 AND pantalla_id = $2',
    [usuarioId, pantalla.id],
  );
  const previo = existente.rows[0];
  const xpPrevio = previo?.xp_ganado ?? 0;

  if (!aprobado) {
    await query(
      `INSERT INTO progreso (usuario_id, pantalla_id, estado, puntaje, intentos, xp_ganado)
       VALUES ($1, $2, 'en_progreso', $3, 1, 0)
       ON CONFLICT (usuario_id, pantalla_id) DO UPDATE
       SET estado = CASE WHEN progreso.estado = 'completado' THEN 'completado' ELSE 'en_progreso' END,
           puntaje = GREATEST(progreso.puntaje, EXCLUDED.puntaje),
           intentos = progreso.intentos + 1`,
      [usuarioId, pantalla.id, puntaje],
    );
    return { aprobado: false, xpGanado: 0, insigniasNuevas: [], siguiente: null };
  }

  const xpGanado = Math.max(0, pantalla.xp_recompensa - xpPrevio);

  await query(
    `INSERT INTO progreso (usuario_id, pantalla_id, estado, puntaje, intentos, xp_ganado, completado_en)
     VALUES ($1, $2, 'completado', $3, 1, $4, NOW())
     ON CONFLICT (usuario_id, pantalla_id) DO UPDATE
     SET estado = 'completado',
         puntaje = GREATEST(progreso.puntaje, EXCLUDED.puntaje),
         intentos = progreso.intentos + 1,
         xp_ganado = GREATEST(progreso.xp_ganado, EXCLUDED.xp_ganado),
         completado_en = COALESCE(progreso.completado_en, NOW())`,
    [usuarioId, pantalla.id, puntaje, pantalla.xp_recompensa],
  );

  let usuario = (
    await query('SELECT * FROM usuarios WHERE id = $1', [usuarioId])
  ).rows[0];

  if (xpGanado > 0) {
    usuario = (
      await query(
        `UPDATE usuarios
         SET xp = xp + $1, nivel = $2
         WHERE id = $3
         RETURNING *`,
        [xpGanado, calcularNivel(Number(usuario.xp) + xpGanado), usuarioId],
      )
    ).rows[0];
  }

  const insigniasNuevas = [];

  if (puntaje === 100) {
    const insignia = await otorgarInsignia(usuarioId, 'perfecto');
    if (insignia) insigniasNuevas.push(insignia);
  }

  if (pantalla.modulo_id) {
    const insigniaModulo = await otorgarInsigniaModulo(usuarioId, pantalla.modulo_id);
    if (insigniaModulo) insigniasNuevas.push(insigniaModulo);
  }

  const insigniasXp = await otorgarInsigniasXp(usuarioId, usuario.xp);
  insigniasNuevas.push(...insigniasXp);

  return {
    aprobado: true,
    xpGanado,
    xpTotal: usuario.xp,
    nivel: usuario.nivel,
    insigniasNuevas,
    siguiente: await obtenerSiguientePantalla(usuarioId),
  };
}

// GET /api/dashboard
router.get('/dashboard', async (req, res) => {
  const encontrado = await query('SELECT * FROM usuarios WHERE id = $1', [req.user.id]);
  const usuario = encontrado.rows[0];
  if (!usuario) {
    return res.status(404).json({ message: 'Usuario no encontrado.' });
  }

  const completadas = await query(
    `SELECT count(*)::int AS cantidad
     FROM progreso pr
     JOIN pantallas pa ON pa.id = pr.pantalla_id
     WHERE pr.usuario_id = $1 AND pr.estado = 'completado'
       AND pa.numero BETWEEN 10 AND 27`,
    [req.user.id],
  );

  const modulos = await query(
    `SELECT m.id, m.codigo, m.nombre, m.icono, m.color,
            count(pa.id)::int AS total,
            count(pr.id) FILTER (WHERE pr.estado = 'completado')::int AS completadas
     FROM modulos m
     JOIN pantallas pa ON pa.modulo_id = m.id AND pa.tipo = 'leccion'
     LEFT JOIN progreso pr ON pr.pantalla_id = pa.id AND pr.usuario_id = $1
     GROUP BY m.id
     ORDER BY m.orden`,
    [req.user.id],
  );

  const insignias = await query(
    `SELECT i.id, i.codigo, i.nombre, i.descripcion, i.icono,
            (iu.usuario_id IS NOT NULL) AS obtenida, iu.obtenida_en
     FROM insignias i
     LEFT JOIN insignias_usuario iu ON iu.insignia_id = i.id AND iu.usuario_id = $1
     ORDER BY i.id`,
    [req.user.id],
  );

  const posicion = await query(
    `SELECT count(*)::int + 1 AS posicion
     FROM usuarios
     WHERE rol = 'estudiante' AND xp > (SELECT xp FROM usuarios WHERE id = $1)`,
    [req.user.id],
  );

  const actividad = await query(
    `SELECT to_char(dia, 'YYYY-MM-DD') AS fecha,
            COALESCE(sum(pr.xp_ganado), 0)::int AS xp
     FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, '1 day') AS dia
     LEFT JOIN progreso pr
       ON pr.usuario_id = $1 AND pr.completado_en::date = dia::date
     GROUP BY dia
     ORDER BY dia`,
    [req.user.id],
  );

  const certificado = await query(
    'SELECT codigo, puntaje, emitido_en FROM certificados WHERE usuario_id = $1',
    [req.user.id],
  );

  const leccionesCompletadas = completadas.rows[0].cantidad;

  return res.json({
    usuario: mapUsuario(usuario),
    stats: {
      xp: usuario.xp,
      nivel: usuario.nivel,
      racha: usuario.racha,
      lecciones_completadas: leccionesCompletadas,
      total_lecciones: TOTAL_LECCIONES,
      porcentaje: Math.round((leccionesCompletadas / TOTAL_LECCIONES) * 100),
      insignias: insignias.rows.filter((i) => i.obtenida).length,
      posicion: posicion.rows[0].posicion,
      certificado: certificado.rows[0] || null,
    },
    modulos: modulos.rows.map((m) => ({
      ...m,
      porcentaje: m.total ? Math.round((m.completadas / m.total) * 100) : 0,
    })),
    siguiente: await obtenerSiguientePantalla(req.user.id),
    insignias: insignias.rows,
    actividad: actividad.rows,
  });
});

// GET /api/pantallas/:numero
router.get('/pantallas/:numero', async (req, res) => {
  const numero = Number(req.params.numero);
  if (!Number.isInteger(numero) || numero < 1 || numero > 30) {
    return res.status(400).json({ message: 'Número de pantalla inválido.' });
  }

  const pantalla = await obtenerPantalla(numero);
  if (!pantalla) {
    return res.status(404).json({ message: 'Pantalla no encontrada.' });
  }

  const usuario = (await query('SELECT * FROM usuarios WHERE id = $1', [req.user.id])).rows[0];
  const { bloqueada, motivo } = await estaDesbloqueada(usuario, numero);

  const progreso = await query(
    `SELECT estado, puntaje, intentos FROM progreso
     WHERE usuario_id = $1 AND pantalla_id = $2`,
    [req.user.id, pantalla.id],
  );

  const retos = await query(
    `SELECT id, tipo, enunciado, codigo, opciones, dificultad, xp, orden
     FROM retos WHERE pantalla_id = $1 ORDER BY orden, id`,
    [pantalla.id],
  );

  return res.json({
    ...mapPantalla(pantalla),
    retos: retos.rows,
    estado: progreso.rows[0]?.estado || 'pendiente',
    puntaje: progreso.rows[0]?.puntaje || 0,
    intentos: progreso.rows[0]?.intentos || 0,
    bloqueada,
    motivo,
  });
});

// POST /api/pantallas/:numero/responder
router.post('/pantallas/:numero/responder', async (req, res) => {
  const numero = Number(req.params.numero);
  const respuesta = req.body?.respuesta;

  const pantalla = await obtenerPantalla(numero);
  if (!pantalla) {
    return res.status(404).json({ message: 'Pantalla no encontrada.' });
  }

  const usuario = (await query('SELECT * FROM usuarios WHERE id = $1', [req.user.id])).rows[0];
  const { bloqueada, motivo } = await estaDesbloqueada(usuario, numero);
  if (bloqueada) {
    return res.status(403).json({ message: motivo });
  }

  const reto = await query(
    'SELECT * FROM retos WHERE pantalla_id = $1 ORDER BY orden, id LIMIT 1',
    [pantalla.id],
  );
  const fila = reto.rows[0];
  if (!fila) {
    return res.status(400).json({ message: 'Esta pantalla no tiene un reto evaluable.' });
  }

  const correcta = respuestaCorrecta(fila.tipo, respuesta, fila.respuesta_correcta);
  const puntaje = correcta ? 100 : 0;
  const progreso = await registrarProgreso(req.user.id, pantalla, puntaje, correcta);

  return res.json({
    correcta,
    respuestaCorrecta: fila.respuesta_correcta,
    explicacion: fila.explicacion,
    puntaje,
    ...progreso,
  });
});

// GET /api/modulos
router.get('/modulos', async (req, res) => {
  const resultado = await query(
    `SELECT m.*, 
            COALESCE(json_agg(
              json_build_object(
                'numero', pa.numero,
                'titulo', pa.titulo,
                'subtitulo', pa.subtitulo,
                'xp', pa.xp_recompensa,
                'estado', COALESCE(pr.estado, 'pendiente'),
                'puntaje', COALESCE(pr.puntaje, 0)
              ) ORDER BY pa.numero
            ) FILTER (WHERE pa.id IS NOT NULL), '[]') AS pantallas
     FROM modulos m
     LEFT JOIN pantallas pa ON pa.modulo_id = m.id AND pa.tipo = 'leccion'
     LEFT JOIN progreso pr ON pr.pantalla_id = pa.id AND pr.usuario_id = $1
     GROUP BY m.id
     ORDER BY m.orden`,
    [req.user.id],
  );
  return res.json({ modulos: resultado.rows });
});

// GET /api/glosario
router.get('/glosario', async (req, res) => {
  const buscar = String(req.query.buscar || '').trim();
  const categoria = String(req.query.categoria || '').trim();

  const resultado = await query(
    `SELECT * FROM glosario
     WHERE ($1 = '' OR termino ILIKE '%' || $1 || '%' OR definicion ILIKE '%' || $1 || '%')
       AND ($2 = '' OR categoria = $2)
     ORDER BY categoria, termino`,
    [buscar, categoria],
  );

  const categorias = await query(
    'SELECT DISTINCT categoria FROM glosario ORDER BY categoria',
  );

  return res.json({
    terminos: resultado.rows,
    categorias: categorias.rows.map((fila) => fila.categoria),
  });
});

// GET /api/clasificacion
router.get('/clasificacion', async (req, res) => {
  const ranking = await query(
    `SELECT id, nombre, avatar, xp, nivel, racha, diagnostico_nivel
     FROM usuarios
     WHERE rol = 'estudiante'
     ORDER BY xp DESC, nombre ASC
     LIMIT 20`,
  );

  const posicion = await query(
    `SELECT count(*)::int + 1 AS posicion
     FROM usuarios
     WHERE rol = 'estudiante' AND xp > (SELECT xp FROM usuarios WHERE id = $1)`,
    [req.user.id],
  );

  return res.json({
    ranking: ranking.rows.map((fila, indice) => ({ ...fila, posicion: indice + 1 })),
    posicion: posicion.rows[0].posicion,
  });
});

// GET /api/evaluacion-final
router.get('/evaluacion-final', async (req, res) => {
  const preguntas = await query(
    `SELECT id, modulo, dificultad, habilidad, enunciado, opciones
     FROM preguntas_diagnostico
     WHERE activa = TRUE
     ORDER BY RANDOM()
     LIMIT 10`,
  );

  const certificado = await query(
    'SELECT codigo, puntaje, emitido_en FROM certificados WHERE usuario_id = $1',
    [req.user.id],
  );

  return res.json({
    preguntas: preguntas.rows.map((p) => ({
      id: p.id,
      modulo: p.modulo,
      dificultad: Number(p.dificultad),
      habilidad: p.habilidad,
      enunciado: p.enunciado,
      opciones: p.opciones,
    })),
    certificado: certificado.rows[0] || null,
  });
});

// POST /api/evaluacion-final
router.post('/evaluacion-final', async (req, res) => {
  const respuestas = Array.isArray(req.body?.respuestas) ? req.body.respuestas : [];
  if (respuestas.length === 0) {
    return res.status(400).json({ message: 'Debes enviar tus respuestas.' });
  }

  const ids = respuestas.map((r) => Number(r.preguntaId)).filter(Number.isInteger);
  const preguntas = await query(
    `SELECT id, respuesta_correcta FROM preguntas_diagnostico WHERE id = ANY($1::int[])`,
    [ids],
  );

  const mapa = new Map(preguntas.rows.map((p) => [p.id, p.respuesta_correcta]));
  let correctas = 0;

  for (const respuesta of respuestas) {
    if (mapa.get(Number(respuesta.preguntaId)) === Number(respuesta.opcion)) {
      correctas += 1;
    }
  }

  const total = preguntas.rows.length || respuestas.length;
  const puntaje = Math.round((correctas / total) * 100);
  const aprobado = puntaje >= 70;

  if (!aprobado) {
    return res.json({
      aprobado: false,
      puntaje,
      correctas,
      total,
      mensaje: 'Necesitas al menos 70% para obtener el certificado. ¡Repasa e inténtalo de nuevo!',
    });
  }

  let certificado = (
    await query('SELECT codigo, puntaje, emitido_en FROM certificados WHERE usuario_id = $1', [
      req.user.id,
    ])
  ).rows[0];

  if (!certificado) {
    const codigo = `LP-${new Date().getFullYear()}-${String(req.user.id).padStart(3, '0')}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const insertado = await query(
      `INSERT INTO certificados (usuario_id, codigo, puntaje)
       VALUES ($1, $2, $3)
       RETURNING codigo, puntaje, emitido_en`,
      [req.user.id, codigo, puntaje],
    );
    certificado = insertado.rows[0];
  }

  const pantalla = await obtenerPantalla(30);
  const progreso = pantalla
    ? await registrarProgreso(req.user.id, pantalla, 100, true)
    : { xpGanado: 0, xpTotal: 0, nivel: 1, insigniasNuevas: [] };

  const insignia = await otorgarInsignia(req.user.id, 'finalista');
  if (insignia) progreso.insigniasNuevas.push(insignia);

  return res.json({
    aprobado: true,
    puntaje,
    correctas,
    total,
    certificado,
    ...progreso,
  });
});

export default router;
