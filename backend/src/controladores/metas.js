import { prisma } from '../prisma.js';
import { ErrorHttp } from '../middleware/errores.js';

// Cuenta los libros terminados en un año
export const contarLeidos = (usuarioId, anio) =>
  prisma.lectura.count({
    where: {
      usuarioId,
      estado: 'leido',
      fechaFin: { gte: new Date(anio, 0, 1), lt: new Date(anio + 1, 0, 1) },
    },
  });

export async function listar(req, res) {
  const metas = await prisma.meta.findMany({
    where: { usuarioId: req.usuarioId },
    orderBy: { anio: 'desc' },
  });
  res.json(
    await Promise.all(metas.map(async (m) => ({ ...m, leidos: await contarLeidos(req.usuarioId, m.anio) })))
  );
}

export async function guardar(req, res) {
  const anio = Number(req.body.anio || new Date().getFullYear());
  const librosObjetivo = Number(req.body.librosObjetivo);
  if (!Number.isInteger(anio) || !Number.isInteger(librosObjetivo) || librosObjetivo < 1) {
    throw new ErrorHttp(400, 'Escribe un objetivo de al menos 1 libro');
  }
  const meta = await prisma.meta.upsert({
    where: { usuarioId_anio: { usuarioId: req.usuarioId, anio } },
    update: { librosObjetivo },
    create: { usuarioId: req.usuarioId, anio, librosObjetivo },
  });
  res.status(201).json({ ...meta, leidos: await contarLeidos(req.usuarioId, anio) });
}