import { prisma } from '../prisma.js';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { lecturaPropia } from './lecturas.js';

const NOMBRES = {
  apunte: 'Apunte', analisis: 'Análisis', reflexion: 'Reflexión', pregunta: 'Pregunta',
  investigacion: 'Investigación', cita: 'Cita favorita', articulo: 'Artículo clave',
  concepto: 'Concepto', caso: 'Caso', jurisprudencia: 'Jurisprudencia',
  ejemplo: 'Ejemplo', ejercicio: 'Ejercicio',
};
const nombreTipo = (t) => NOMBRES[t] || 'Nota rápida';
const fecha = (f) => new Date(f).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });

// Junta todo lo que el recorrido necesita
async function armar(req) {
  const lectura = await lecturaPropia(req.params.id, req.usuarioId);
  const completa = await prisma.lectura.findUnique({
    where: { id: lectura.id },
    include: {
      libro: { include: { autor: true, genero: true } },
      sesiones: true,
      entradas: { orderBy: { fecha: 'asc' } },
    },
  });
  const { entradas, sesiones, libro } = completa;

  // Agrupa las notas por cadena (cada nota con su nota original)
  const porId = new Map(entradas.map((e) => [e.id, e]));
  const raizDe = (e) => {
    let r = e;
    while (r.entradaOrigenId && porId.has(r.entradaOrigenId)) r = porId.get(r.entradaOrigenId);
    return r;
  };
  const grupos = new Map();
  for (const e of entradas) {
    const r = raizDe(e);
    if (!grupos.has(r.id)) grupos.set(r.id, []);
    grupos.get(r.id).push(e);
  }
  const cadenas = [];
  const sueltas = [];
  for (const g of grupos.values()) (g.length > 1 ? cadenas : sueltas).push(...(g.length > 1 ? [g] : g));

  const preguntas = sueltas.filter((e) => e.tipo === 'pregunta');
  return {
    libro: {
      titulo: libro.titulo, autor: libro.autor.nombre, genero: libro.genero.nombre,
      modalidad: libro.modalidad, paginas: libro.paginas,
    },
    lectura: {
      estado: completa.estado, calificacion: completa.calificacion,
      fechaInicio: completa.fechaInicio, fechaFin: completa.fechaFin,
    },
    resumen: {
      sesiones: sesiones.length,
      minutos: sesiones.reduce((s, x) => s + x.minutos, 0),
      paginasLeidas: sesiones.reduce((s, x) => s + x.paginasLeidas, 0),
      notas: entradas.length,
    },
    cadenas,
    notas: sueltas.filter((e) => e.tipo !== 'pregunta' && e.tipo !== 'cita'),
    preguntasAbiertas: preguntas.filter((e) => !e.resuelta),
    preguntasResueltas: preguntas.filter((e) => e.resuelta),
    citas: sueltas.filter((e) => e.tipo === 'cita'),
    conclusion: completa.resena || '',
  };
}

export async function recorrido(req, res) {
  res.json(await armar(req));
}

// ---- Exportar a Word ----
const parrafos = (texto, opciones = {}) =>
  texto.split('\n').map(
    (linea) => new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: linea, ...opciones })] })
  );
const titulo = (texto) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 300, after: 120 },
    children: [new TextRun(texto)],
  });
const nota = (e) => [
  ...parrafos(`${fecha(e.fecha)} · ${nombreTipo(e.tipo)}${e.pagina ? ` · p. ${e.pagina}` : ''}`, {
    italics: true, color: '666666',
  }),
  ...parrafos(e.texto),
  new Paragraph({ children: [] }),
];

export async function recorridoWord(req, res) {
  const r = await armar(req);
  const hijos = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(r.libro.titulo)] }),
    ...parrafos(`${r.libro.autor} · ${r.libro.genero}`, { color: '666666' }),
  ];
  if (r.lectura.fechaInicio) {
    const fin = r.lectura.fechaFin ? ` al ${fecha(r.lectura.fechaFin)}` : '';
    hijos.push(...parrafos(`Lectura: del ${fecha(r.lectura.fechaInicio)}${fin}`));
  }
  hijos.push(
    ...parrafos(
      `${r.resumen.sesiones} sesiones · ${r.resumen.paginasLeidas} páginas · ${r.resumen.minutos} minutos · ${r.resumen.notas} notas`
    )
  );

  if (r.cadenas.length) {
    hijos.push(titulo('Cómo evolucionaron tus ideas'));
    r.cadenas.forEach((cadena, i) => {
      hijos.push(...parrafos(`Idea ${i + 1}`, { bold: true }));
      cadena.forEach((e) => hijos.push(...nota(e)));
    });
  }
  if (r.notas.length) {
    hijos.push(titulo('Durante la lectura'));
    r.notas.forEach((e) => hijos.push(...nota(e)));
  }
  if (r.preguntasResueltas.length || r.preguntasAbiertas.length) {
    hijos.push(titulo('Preguntas'));
    if (r.preguntasResueltas.length) {
      hijos.push(...parrafos('Resueltas', { bold: true }));
      r.preguntasResueltas.forEach((e) => hijos.push(...nota(e)));
    }
    if (r.preguntasAbiertas.length) {
      hijos.push(...parrafos('Abiertas', { bold: true }));
      r.preguntasAbiertas.forEach((e) => hijos.push(...nota(e)));
    }
  }
  if (r.citas.length) {
    hijos.push(titulo('Citas favoritas'));
    r.citas.forEach((e) => hijos.push(...nota(e)));
  }
  if (r.conclusion) {
    hijos.push(titulo('Mi conclusión final'), ...parrafos(r.conclusion));
  }

  const buffer = await Packer.toBuffer(new Document({ sections: [{ children: hijos }] }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  res.setHeader('Content-Disposition', 'attachment; filename="recorrido.docx"');
  res.send(buffer);
}