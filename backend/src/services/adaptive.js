import { query } from '../db.js';

export const TOTAL_PREGUNTAS = 10;

// Secuencia de módulos para garantizar cobertura de las 4 áreas.
const SECUENCIA_MODULOS = [1, 2, 3, 4, 1, 2, 3, 4, 1, 2];

export function mapPregunta(pregunta) {
  return {
    id: pregunta.id,
    modulo: pregunta.modulo,
    dificultad: Number(pregunta.dificultad),
    habilidad: pregunta.habilidad,
    enunciado: pregunta.enunciado,
    opciones: pregunta.opciones,
  };
}

export function actualizarHabilidad(theta, dificultad, correcta) {
  const probabilidad = 1 / (1 + Math.exp(-(Number(theta) - Number(dificultad))));
  const nuevo = Number(theta) + 0.7 * ((correcta ? 1 : 0) - probabilidad);
  return Math.max(-3, Math.min(3, Math.round(nuevo * 100) / 100));
}

export function nivelDesdeHabilidad(theta) {
  if (theta < -0.35) return 'principiante';
  if (theta < 0.55) return 'intermedio';
  return 'avanzado';
}

export function recomendacionDesdeNivel(nivel) {
  const recomendaciones = {
    principiante:
      'Empieza por el Módulo 1 para reforzar variables, tipos de datos y operadores. Avanza a tu ritmo: cada reto vale experiencia.',
    intermedio:
      'Ya dominas lo básico. Refuerza condicionales y operadores lógicos en el Módulo 2 antes de pasar a ciclos y colecciones.',
    avanzado:
      'Tienes una base sólida. Avanza directo a ciclos, colecciones y componentes de Angular para consolidar tu nivel.',
  };
  return recomendaciones[nivel] || recomendaciones.principiante;
}

export async function seleccionarPregunta(numero, theta, respondidas) {
  const modulo = SECUENCIA_MODULOS[(numero - 1) % SECUENCIA_MODULOS.length];
  const excluidas = respondidas.length ? respondidas : [];

  let resultado = await query(
    `SELECT id, modulo, dificultad, habilidad, enunciado, opciones
     FROM preguntas_diagnostico
     WHERE activa = TRUE
       AND modulo = $1
       AND NOT (id = ANY($2::int[]))
     ORDER BY ABS(dificultad - $3) ASC, id ASC
     LIMIT 1`,
    [modulo, excluidas, theta],
  );

  if (!resultado.rows[0]) {
    resultado = await query(
      `SELECT id, modulo, dificultad, habilidad, enunciado, opciones
       FROM preguntas_diagnostico
       WHERE activa = TRUE
         AND NOT (id = ANY($1::int[]))
       ORDER BY ABS(dificultad - $2) ASC, id ASC
       LIMIT 1`,
      [excluidas, theta],
    );
  }

  return resultado.rows[0] ? mapPregunta(resultado.rows[0]) : null;
}
