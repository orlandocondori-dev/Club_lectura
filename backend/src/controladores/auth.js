import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma.js';
import { ErrorHttp } from '../middleware/errores.js';

const firmar = (id) => jwt.sign({ id }, process.env.JWT_SECRETO, { expiresIn: '30d' });
const publico = (u) => ({ id: u.id, nombre: u.nombre, email: u.email });

export async function registro(req, res) {
  const { nombre, email, password } = req.body;
  if (!nombre?.trim() || !email?.trim() || !password) {
    throw new ErrorHttp(400, 'Nombre, correo y contraseña son obligatorios');
  }
  if (password.length < 6) {
    throw new ErrorHttp(400, 'La contraseña debe tener al menos 6 caracteres');
  }
  const correo = email.trim().toLowerCase();
  if (await prisma.usuario.findUnique({ where: { email: correo } })) {
    throw new ErrorHttp(409, 'Ese correo ya está registrado');
  }
  const usuario = await prisma.usuario.create({
    data: { nombre: nombre.trim(), email: correo, passwordHash: await bcrypt.hash(password, 10) },
  });
  res.status(201).json({ token: firmar(usuario.id), usuario: publico(usuario) });
}

export async function ingreso(req, res) {
  const { email, password } = req.body;
  const usuario = email
    ? await prisma.usuario.findUnique({ where: { email: email.trim().toLowerCase() } })
    : null;
  if (!usuario || !(await bcrypt.compare(password || '', usuario.passwordHash))) {
    throw new ErrorHttp(401, 'Correo o contraseña incorrectos');
  }
  res.json({ token: firmar(usuario.id), usuario: publico(usuario) });
}

export async function yo(req, res) {
  const usuario = await prisma.usuario.findUnique({ where: { id: req.usuarioId } });
  if (!usuario) throw new ErrorHttp(401, 'Usuario no encontrado');
  res.json(publico(usuario));
}