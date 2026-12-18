import { prisma } from '../prisma.js';
import { ErrorHttp } from '../middleware/errores.js';
import { TIPOS_ENTRADA } from '../constantes.js';
import { lecturaPropia } from './lecturas.js';

async function entradaPropia(id, usuarioId) {
  const n = Number(id);
  const entrada = Number.isInteger(n)
    ? await prisma.entrada.findUnique({ where: { id: n }, include: { lectura: true } })
    : null;
  if (!entrada || entrada.lectura.usuarioId !== usuarioId) {
    throw new ErrorHttp(404, 'Entrada no encontrada');
  }
  return entrada;
}

function validarTipo(tipo) {
  if (tipo !== null && tipo !== undefined && tipo !== '' && !TIPOS_ENTRADA.includes(tipo)) {
    throw new ErrorHttp(400, 'Tipo de entrada no válido');
  }
  return tipo || null;
}

export async function listar(req, res) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  const where = { lecturaId: lectura.id };
  if (req.query.tipo === 'sin_tipo') where.tipo = null;
  else if (req.query.tipo) where.tipo = req.query.tipo;
  res.json(await prisma.entrada.findMany({ where, orderBy: { fecha: 'desc' } }));
}

// Solo el texto es obligatorio: todo lo demás es opcional
export async function crear(req, res) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  const texto = req.body.texto?.trim();
  if (!texto) throw new ErrorHttp(400, 'Escribe algo antes de guardar');
  const tipo = validarTipo(req.body.tipo);
  const pagina = req.body.pagina ? Number(req.body.pagina) : null;
  if (pagina !== null && (!Number.isInteger(pagina) || pagina < 0)) {
    throw new ErrorHttp(400, 'La página debe ser un número entero');
  }
  const capitulo = req.body.capitulo?.trim() || null;

  // Si la nota responde a otra anterior, se enlaza
  let entradaOrigenId = null;
  if (req.body.entradaOrigenId) {
    const origen = await prisma.entrada.findFirst({
      where: { id: Number(req.body.entradaOrigenId), lecturaId: lectura.id },
    });
    if (!origen) throw new ErrorHttp(404, 'La nota a la que respondes no existe');
    entradaOrigenId = origen.id;
  }

  const entrada = await prisma.entrada.create({
    data: { lecturaId: lectura.id, texto, tipo, pagina, capitulo, entradaOrigenId },
  });
  res.status(201).json(entrada);
}

export async function actualizar(req, res) {
  const entrada = await entradaPropia(req.params.id, req.usuarioId);
  const datos = {};
  if (req.body.texto !== undefined) {
    if (!req.body.texto.trim()) throw new ErrorHttp(400, 'El texto no puede quedar vacío');
    datos.texto = req.body.texto.trim();
  }
  if (req.body.tipo !== undefined) datos.tipo = validarTipo(req.body.tipo);
  if (req.body.resuelta !== undefined) datos.resuelta = Boolean(req.body.resuelta);
  res.json(await prisma.entrada.update({ where: { id: entrada.id }, data: datos }));
}

export async function eliminar(req, res) {
  const entrada = await entradaPropia(req.params.id, req.usuarioId);
  await prisma.entrada.delete({ where: { id: entrada.id } });
  res.status(204).end();
}

// Devuelve toda la historia de una idea: la nota original y sus respuestas, en orden de fecha
export async function cadena(req, res) {
  const entrada = await entradaPropia(req.params.id, req.usuarioId);
  const todas = await prisma.entrada.findMany({
    where: { lecturaId: entrada.lecturaId },
    orderBy: { fecha: 'asc' },
  });
  const porId = new Map(todas.map((e) => [e.id, e]));

  // Sube hasta la nota original de la cadena
  let raiz = porId.get(entrada.id);
  while (raiz.entradaOrigenId && porId.has(raiz.entradaOrigenId)) {
    raiz = porId.get(raiz.entradaOrigenId);
  }

  // Baja recogiendo todas las respuestas
  const resultado = [];
  const cola = [raiz];
  while (cola.length) {
    const actual = cola.shift();
    resultado.push(actual);
    cola.push(...todas.filter((e) => e.entradaOrigenId === actual.id));
  }
  resultado.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  res.json(resultado);
}