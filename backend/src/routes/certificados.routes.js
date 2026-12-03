import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

// GET /api/certificados/verificar/:codigo  (público)
router.get('/verificar/:codigo', async (req, res) => {
  const codigo = String(req.params.codigo || '').trim().toUpperCase();

  const resultado = await query(
    `SELECT c.codigo, c.puntaje, c.emitido_en,
            u.nombre AS estudiante, u.correo
     FROM certificados c
     JOIN usuarios u ON u.id = c.usuario_id
     WHERE upper(c.codigo) = $1`,
    [codigo],
  );

  if (!resultado.rows[0]) {
    return res.status(404).json({ valido: false, message: 'Certificado no encontrado.' });
  }

  return res.json({ valido: true, certificado: resultado.rows[0] });
});

export default router;
