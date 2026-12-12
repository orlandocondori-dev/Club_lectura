import jwt from 'jsonwebtoken';

export function requiereSesion(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Debes iniciar sesión' });
  try {
    req.usuarioId = jwt.verify(token, process.env.JWT_SECRETO).id;
    next();
  } catch {
    res.status(401).json({ error: 'Sesión inválida o vencida' });
  }
}