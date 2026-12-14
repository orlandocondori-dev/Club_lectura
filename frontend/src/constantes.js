export const ESTADOS = [
  ['pendiente', 'Pendiente'],
  ['leyendo', 'Leyendo'],
  ['leido', 'Leído'],
];

export const MODALIDADES = [
  ['narrativa', 'Novela / narrativa'],
  ['academico', 'Académico'],
  ['derecho', 'Derecho / leyes'],
  ['tecnico', 'Técnico'],
  ['ensayo', 'Ensayo / no ficción'],
];

const TIPOS_BASE = [
  ['apunte', 'Apunte'],
  ['analisis', 'Análisis'],
  ['reflexion', 'Reflexión'],
  ['pregunta', 'Pregunta'],
  ['investigacion', 'Investigación'],
  ['cita', 'Cita favorita'],
];

// Tipos extra según el tipo de libro
const TIPOS_EXTRA = {
  derecho: [['articulo', 'Artículo clave'], ['concepto', 'Concepto'], ['caso', 'Caso'], ['jurisprudencia', 'Jurisprudencia']],
  tecnico: [['ejemplo', 'Ejemplo'], ['ejercicio', 'Ejercicio']],
  academico: [['concepto', 'Concepto']],
};

export const tiposDe = (modalidad) => [...TIPOS_BASE, ...(TIPOS_EXTRA[modalidad] || [])];

export const nombreTipo = (tipo) =>
  [...TIPOS_BASE, ...Object.values(TIPOS_EXTRA).flat()].find(([k]) => k === tipo)?.[1] || 'Nota rápida';

export const nombreEstado = (estado) => ESTADOS.find(([k]) => k === estado)?.[1] || estado;