import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';
import { mapUsuario, otorgarInsignia } from '../services/gamificacion.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function firmarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '7d' },
  );
}

function calcularRacha(usuario) {
  if (!usuario.ultima_actividad) return 1;

  const hoy = new Date();
  const ultima = new Date(usuario.ultima_actividad);
  const dias = Math.floor(
    (Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) -
      Date.UTC(ultima.getFullYear(), ultima.getMonth(), ultima.getDate())) /
      86_400_000,
  );

  if (dias <= 0) return Math.max(1, usuario.racha);
  if (dias === 1) return usuario.racha + 1;
  return 1;
}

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

// POST /api/auth/registro
router.post('/registro', async (req, res) => {
  const nombre = String(req.body?.nombre || '').trim();
  const correo = String(req.body?.correo || '').trim().toLowerCase();
  const contrasena = String(req.body?.contrasena || '');

  if (nombre.length < 2) {
    return res.status(400).json({ message: 'El nombre debe tener al menos 2 caracteres.' });
  }
  if (!CORREO_VALIDO.test(correo)) {
    return res.status(400).json({ message: 'Ingresa un correo electrónico válido.' });
  }
  if (contrasena.length < 6) {
    return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres.' });
  }

  const existe = await query('SELECT id FROM usuarios WHERE correo = $1', [correo]);
  if (existe.rowCount) {
    return res.status(409).json({ message: 'Ya existe una cuenta con ese correo.' });
  }

  const hash = await bcrypt.hash(contrasena, 10);
  const creado = await query(
    `INSERT INTO usuarios (nombre, correo, contrasena_hash, racha, ultima_actividad)
     VALUES ($1, $2, $3, 1, CURRENT_DATE)
     RETURNING *`,
    [nombre, correo, hash],
  );

  const usuario = creado.rows[0];
  await marcarPantallasBase(usuario.id, [1, 2]);
  const insignia = await otorgarInsignia(usuario.id, 'primer_paso');

  return res.status(201).json({
    token: firmarToken(usuario),
    usuario: mapUsuario(usuario),
    insigniasNuevas: insignia ? [insignia] : [],
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const correo = String(req.body?.correo || req.body?.usuario || '').trim().toLowerCase();
  const contrasena = String(req.body?.contrasena || req.body?.password || '');

  if (!correo || !contrasena) {
    return res.status(400).json({ message: 'Correo y contraseña son obligatorios.' });
  }

  const encontrado = await query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
  const usuario = encontrado.rows[0];

  if (!usuario || !(await bcrypt.compare(contrasena, usuario.contrasena_hash))) {
    return res.status(401).json({ message: 'Correo o contraseña incorrectos.' });
  }

  const racha = calcularRacha(usuario);
  const actualizado = await query(
    `UPDATE usuarios
     SET racha = $1, ultima_actividad = CURRENT_DATE
     WHERE id = $2
     RETURNING *`,
    [racha, usuario.id],
  );

  await marcarPantallasBase(usuario.id, [1, 2]);

  return res.json({
    token: firmarToken(actualizado.rows[0]),
    usuario: mapUsuario(actualizado.rows[0]),
  });
});

// GET /api/auth/perfil
router.get('/perfil', requireAuth, async (req, res) => {
  const encontrado = await query('SELECT * FROM usuarios WHERE id = $1', [req.user.id]);
  if (!encontrado.rows[0]) {
    return res.status(404).json({ message: 'Usuario no encontrado.' });
  }

  const insignias = await query(
    `SELECT i.id, i.codigo, i.nombre, i.descripcion, i.icono, i.criterio,
            (iu.usuario_id IS NOT NULL) AS obtenida, iu.obtenida_en
     FROM insignias i
     LEFT JOIN insignias_usuario iu
       ON iu.insignia_id = i.id AND iu.usuario_id = $1
     ORDER BY i.id`,
    [req.user.id],
  );

  const estadisticas = await query(
    `SELECT
       count(*) FILTER (WHERE pr.estado = 'completado' AND pa.tipo = 'leccion')::int AS lecciones_completadas,
       count(*) FILTER (WHERE pr.estado = 'completado')::int AS pantallas_completadas,
       COALESCE(sum(pr.xp_ganado), 0)::int AS xp_progreso
     FROM progreso pr
     JOIN pantallas pa ON pa.id = pr.pantalla_id
     WHERE pr.usuario_id = $1`,
    [req.user.id],
  );

  const ranking = await query(
    `SELECT count(*)::int + 1 AS posicion
     FROM usuarios
     WHERE rol = 'estudiante'
       AND xp > (SELECT xp FROM usuarios WHERE id = $1)`,
    [req.user.id],
  );

  return res.json({
    usuario: mapUsuario(encontrado.rows[0]),
    insignias: insignias.rows,
    estadisticas: {
      ...estadisticas.rows[0],
      total_lecciones: 18,
      posicion: ranking.rows[0].posicion,
    },
  });
});

// PUT /api/auth/perfil
router.put('/perfil', requireAuth, async (req, res) => {
  const nombre = String(req.body?.nombre || '').trim();
  const avatar = String(req.body?.avatar || '').trim();

  if (nombre.length < 2) {
    return res.status(400).json({ message: 'El nombre debe tener al menos 2 caracteres.' });
  }
  if (avatar.length === 0 || avatar.length > 10) {
    return res.status(400).json({ message: 'Selecciona un avatar válido.' });
  }

  const actualizado = await query(
    `UPDATE usuarios SET nombre = $1, avatar = $2 WHERE id = $3 RETURNING *`,
    [nombre, avatar, req.user.id],
  );

  return res.json({ usuario: mapUsuario(actualizado.rows[0]) });
});

export default router;
