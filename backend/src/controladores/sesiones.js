import { prisma } from '../prisma.js';
import { ErrorHttp } from '../middleware/errores.js';
import { lecturaPropia } from './lecturas.js';

export async function listar(req, res) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  const sesiones = await prisma.sesion.findMany({
    where: { lecturaId: lectura.id },
    orderBy: { fecha: 'desc' },
  });
  res.json(sesiones);
}

export async function crear(req, res) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  const paginasLeidas = Number(req.body.paginasLeidas ?? 0);
  const minutos = Number(req.body.minutos ?? 0);
  if (![paginasLeidas, minutos].every((n) => Number.isInteger(n) && n >= 0)) {
    throw new ErrorHttp(400, 'Las páginas y los minutos deben ser números enteros, sin negativos');
  }
  if (paginasLeidas === 0 && minutos === 0) {
    throw new ErrorHttp(400, 'Escribe al menos las páginas o los minutos');
  }
  const fecha = req.body.fecha ? new Date(req.body.fecha) : new Date();
  if (isNaN(fecha)) throw new ErrorHttp(400, 'Fecha no válida');
  // La nota rápida es opcional
  const nota = typeof req.body.nota === 'string' && req.body.nota.trim() ? req.body.nota.trim() : null;

  const sesion = await prisma.sesion.create({
    data: { lecturaId: lectura.id, fecha, paginasLeidas, minutos, nota },
  });

  // Si el libro estaba pendiente, al leer pasa a "leyendo"
  if (lectura.estado === 'pendiente') {
    await prisma.lectura.update({
      where: { id: lectura.id },
      data: { estado: 'leyendo', fechaInicio: lectura.fechaInicio || new Date() },
    });
  }
  res.status(201).json(sesion);
}