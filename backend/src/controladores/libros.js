import { prisma } from '../prisma.js';
import { ErrorHttp } from '../middleware/errores.js';

const MODALIDADES = ['narrativa', 'academico', 'derecho', 'tecnico', 'ensayo'];
const incluir = { autor: true, genero: true };

export async function listar(req, res) {
  const buscar = (req.query.buscar || '').trim();
  const libros = await prisma.libro.findMany({
    where: buscar ? { titulo: { contains: buscar } } : {},
    include: incluir,
    orderBy: { titulo: 'asc' },
    take: 50,
  });
  res.json(libros);
}

export async function crear(req, res) {
  const { titulo, autor, genero, paginas, modalidad } = req.body;
  if (!titulo?.trim() || !autor?.trim()) {
    throw new ErrorHttp(400, 'El título y el autor son obligatorios');
  }
  const modo = modalidad || 'narrativa';
  if (!MODALIDADES.includes(modo)) throw new ErrorHttp(400, 'Modalidad no válida');
  const numPaginas = Number(paginas || 0);
  if (!Number.isInteger(numPaginas) || numPaginas < 0) {
    throw new ErrorHttp(400, 'Las páginas deben ser un número entero');
  }

  const autorReg = await prisma.autor.upsert({
    where: { nombre: autor.trim() },
    update: {},
    create: { nombre: autor.trim() },
  });
  const nombreGenero = genero?.trim() || 'Sin género';
  const generoReg = await prisma.genero.upsert({
    where: { nombre: nombreGenero },
    update: {},
    create: { nombre: nombreGenero },
  });

  // Los libros son compartidos: si ya existe, se reutiliza
  const existente = await prisma.libro.findFirst({
    where: { titulo: titulo.trim(), autorId: autorReg.id },
    include: incluir,
  });
  if (existente) return res.json(existente);

  const libro = await prisma.libro.create({
    data: {
      titulo: titulo.trim(),
      paginas: numPaginas,
      modalidad: modo,
      autorId: autorReg.id,
      generoId: generoReg.id,
    },
    include: incluir,
  });
  res.status(201).json(libro);
}