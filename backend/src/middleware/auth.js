import jwt from 'jsonwebtoken';

function extraerToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : header.trim();
}

export function requireAuth(req, res, next) {
  const token = extraerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Token no proporcionado.' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Token inválido o expirado.' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.rol !== 'admin') {
    return res.status(403).json({ message: 'Se requiere rol de administrador.' });
  }
  return next();
}
