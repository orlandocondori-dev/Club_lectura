import { prisma } from '../prisma.js';
import { conTotal } from './lecturas.js';
import { contarLeidos } from './metas.js';

const clave = (d) => d.toLocaleDateString('en-CA'); // AAAA-MM-DD

// Días seguidos leyendo. Si hoy aún no lees, la racha de ayer no se rompe.
function calcularRacha(dias) {
  const dia = new Date();
  if (!dias.has(clave(dia))) dia.setDate(dia.getDate() - 1);
  let racha = 0;
  while (dias.has(clave(dia))) {
    racha++;
    dia.setDate(dia.getDate() - 1);
  }
  return racha;
}

export async function resumen(req, res) {
  const usuarioId = req.usuarioId;
  const anio = new Date().getFullYear();
  const hace400 = new Date(Date.now() - 400 * 86400000);
  const hace7 = new Date(Date.now() - 7 * 86400000);

  const [meta, sesiones, leyendo] = await Promise.all([
    prisma.meta.findUnique({ where: { usuarioId_anio: { usuarioId, anio } } }),
    prisma.sesion.findMany({
      where: { lectura: { usuarioId }, fecha: { gte: hace400 } },
      select: { fecha: true, paginasLeidas: true },
    }),
    prisma.lectura.findMany({
      where: { usuarioId, estado: 'leyendo' },
      include: { libro: { include: { autor: true } }, sesiones: { select: { paginasLeidas: true } } },
      orderBy: { id: 'desc' },
      take: 3,
    }),
  ]);

  res.json({
    meta: meta ? { anio, objetivo: meta.librosObjetivo, leidos: await contarLeidos(usuarioId, anio) } : null,
    racha: calcularRacha(new Set(sesiones.map((s) => clave(s.fecha)))),
    paginasSemana: sesiones.filter((s) => s.fecha >= hace7).reduce((t, s) => t + s.paginasLeidas, 0),
    leyendo: leyendo.map(conTotal),
  });
}