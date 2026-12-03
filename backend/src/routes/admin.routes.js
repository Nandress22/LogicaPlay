import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

// GET /api/admin/resumen
router.get('/resumen', async (req, res) => {
  const resumen = await query(
    `SELECT
       (SELECT count(*)::int FROM usuarios) AS usuarios,
       (SELECT count(*)::int FROM usuarios WHERE rol = 'estudiante') AS estudiantes,
       (SELECT count(*)::int FROM progreso WHERE estado = 'completado') AS pantallas_completadas,
       (SELECT count(*)::int FROM certificados) AS certificados,
       (SELECT COALESCE(round(avg(xp)), 0)::int FROM usuarios WHERE rol = 'estudiante') AS xp_promedio`,
  );
  return res.json(resumen.rows[0]);
});

// GET /api/admin/usuarios
router.get('/usuarios', async (req, res) => {
  const usuarios = await query(
    `SELECT u.id, u.nombre, u.correo, u.rol, u.avatar, u.xp, u.nivel, u.racha,
            u.diagnostico_nivel, u.creado_en,
            count(pr.id) FILTER (WHERE pr.estado = 'completado')::int AS pantallas_completadas
     FROM usuarios u
     LEFT JOIN progreso pr ON pr.usuario_id = u.id
     GROUP BY u.id
     ORDER BY u.xp DESC, u.nombre ASC`,
  );
  return res.json({ usuarios: usuarios.rows });
});

// PATCH /api/admin/usuarios/:id/rol
router.patch('/usuarios/:id/rol', async (req, res) => {
  const id = Number(req.params.id);
  const rol = String(req.body?.rol || '');

  if (!['estudiante', 'admin'].includes(rol)) {
    return res.status(400).json({ message: 'Rol inválido.' });
  }
  if (id === req.user.id) {
    return res.status(400).json({ message: 'No puedes cambiar tu propio rol.' });
  }

  const actualizado = await query(
    'UPDATE usuarios SET rol = $1 WHERE id = $2 RETURNING id, nombre, correo, rol',
    [rol, id],
  );
  if (!actualizado.rows[0]) {
    return res.status(404).json({ message: 'Usuario no encontrado.' });
  }
  return res.json({ usuario: actualizado.rows[0] });
});

export default router;
