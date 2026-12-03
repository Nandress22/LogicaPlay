import { query } from '../db.js';

export function calcularNivel(xp) {
  return Math.max(1, Math.floor(Number(xp) / 200) + 1);
}

export function mapUsuario(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
    avatar: usuario.avatar,
    xp: usuario.xp,
    nivel: usuario.nivel,
    racha: usuario.racha,
    diagnostico_nivel: usuario.diagnostico_nivel,
    habilidad: Number(usuario.habilidad),
    creado_en: usuario.creado_en,
  };
}

/**
 * Otorga una insignia si el usuario todavía no la tiene.
 * Devuelve la insignia nueva o null si ya existía.
 */
export async function otorgarInsignia(usuarioId, codigo) {
  const insignia = await query('SELECT id, codigo, nombre, descripcion, icono FROM insignias WHERE codigo = $1', [codigo]);
  if (!insignia.rows[0]) return null;

  const insert = await query(
    `INSERT INTO insignias_usuario (usuario_id, insignia_id)
     VALUES ($1, $2)
     ON CONFLICT (usuario_id, insignia_id) DO NOTHING
     RETURNING insignia_id`,
    [usuarioId, insignia.rows[0].id],
  );

  return insert.rowCount ? insignia.rows[0] : null;
}

export async function otorgarInsigniasXp(usuarioId, xp) {
  const nuevas = [];
  if (Number(xp) >= 100) {
    const insignia = await otorgarInsignia(usuarioId, 'xp_100');
    if (insignia) nuevas.push(insignia);
  }
  if (Number(xp) >= 500) {
    const insignia = await otorgarInsignia(usuarioId, 'xp_500');
    if (insignia) nuevas.push(insignia);
  }
  return nuevas;
}

export async function otorgarInsigniaModulo(usuarioId, moduloId) {
  if (!moduloId) return null;

  const resultado = await query(
    `SELECT count(*)::int AS total,
            count(*) FILTER (WHERE pr.estado = 'completado')::int AS completadas
     FROM pantallas pa
     LEFT JOIN progreso pr
       ON pr.pantalla_id = pa.id AND pr.usuario_id = $1
     WHERE pa.modulo_id = $2 AND pa.tipo = 'leccion'`,
    [usuarioId, moduloId],
  );

  const { total, completadas } = resultado.rows[0];
  if (total > 0 && completadas === total) {
    return otorgarInsignia(usuarioId, `modulo_${moduloId}`);
  }
  return null;
}

export async function obtenerSiguientePantalla(usuarioId) {
  const resultado = await query(
    `SELECT pa.numero, pa.titulo, pa.subtitulo, pa.tipo, pa.xp_recompensa AS xp
     FROM pantallas pa
     LEFT JOIN progreso pr
       ON pr.pantalla_id = pa.id AND pr.usuario_id = $1
     WHERE pa.numero BETWEEN 10 AND 30
       AND COALESCE(pr.estado, 'pendiente') <> 'completado'
     ORDER BY pa.numero
     LIMIT 1`,
    [usuarioId],
  );
  return resultado.rows[0] || null;
}
