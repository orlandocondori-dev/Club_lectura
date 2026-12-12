import { prisma } from '../prisma.js';
import { ErrorHttp } from '../middleware/errores.js';

const ESTADOS = ['pendiente', 'leyendo', 'leido'];

// Busca la lectura y comprueba que sea del usuario que la pide
export async function lecturaPropia(id, usuarioId) {
  const n = Number(id);
  const lectura = Number.isInteger(n) ? await prisma.lectura.findUnique({ where: { id: n } }) : null;
  if (!lectura || lectura.usuarioId !== usuarioId) {
    throw new ErrorHttp(404, 'Lectura no encontrada');
  }
  return lectura;
}

export const conTotal = (l) => {
  const { sesiones, ...resto } = l;
  return { ...resto, paginasLeidas: sesiones.reduce((s, x) => s + x.paginasLeidas, 0) };
};

export async function listar(req, res) {
  const where = { usuarioId: req.usuarioId };
  if (req.query.estado) where.estado = req.query.estado;
  const lecturas = await prisma.lectura.findMany({
    where,
    include: {
      libro: { include: { autor: true, genero: true } },
      sesiones: { select: { paginasLeidas: true } },
    },
    orderBy: { id: 'desc' },
  });
  res.json(lecturas.map(conTotal));
}

export async function agregar(req, res) {
  const libroId = Number(req.body.libroId);
  const estado = req.body.estado || 'pendiente';
  if (!ESTADOS.includes(estado)) throw new ErrorHttp(400, 'Estado no válido');
  const libro = Number.isInteger(libroId)
    ? await prisma.libro.findUnique({ where: { id: libroId } })
    : null;
  if (!libro) throw new ErrorHttp(404, 'Libro no encontrado');
  try {
    const lectura = await prisma.lectura.create({
      data: {
        usuarioId: req.usuarioId,
        libroId,
        estado,
        fechaInicio: estado === 'leyendo' ? new Date() : null,
      },
    });
    res.status(201).json(lectura);
  } catch (e) {
    if (e.code === 'P2002') throw new ErrorHttp(409, 'Ya tienes este libro en tu biblioteca');
    throw e;
  }
}

export async function detalle(req, res) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  const completa = await prisma.lectura.findUnique({
    where: { id: lectura.id },
    include: {
      libro: { include: { autor: true, genero: true, secciones: { orderBy: { orden: 'asc' } } } },
      progresoSecciones: true,
      sesiones: { orderBy: { fecha: 'desc' } },
    },
  });
  res.json({ ...completa, paginasLeidas: completa.sesiones.reduce((s, x) => s + x.paginasLeidas, 0) });
}

export async function actualizar(req, res) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  const { estado, calificacion, resena } = req.body;
  const datos = {};
  if (estado !== undefined) {
    if (!ESTADOS.includes(estado)) throw new ErrorHttp(400, 'Estado no válido');
    datos.estado = estado;
    datos.fechaFin = estado === 'leido' ? lectura.fechaFin || new Date() : null;
    if (estado === 'leyendo' && !lectura.fechaInicio) datos.fechaInicio = new Date();
  }
  if (calificacion !== undefined) {
    const valida =
      calificacion === null || (Number.isInteger(calificacion) && calificacion >= 1 && calificacion <= 5);
    if (!valida) throw new ErrorHttp(400, 'La calificación va de 1 a 5');
    datos.calificacion = calificacion;
  }
  if (resena !== undefined) datos.resena = resena;
  res.json(await prisma.lectura.update({ where: { id: lectura.id }, data: datos }));
}

export async function eliminar(req, res) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  await prisma.lectura.delete({ where: { id: lectura.id } });
  res.status(204).end();
}