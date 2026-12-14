export const porcentaje = (parte, total) =>
  total > 0 ? Math.min(100, Math.round((parte / total) * 100)) : 0;

export const formatearFecha = (f) =>
  new Date(f).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });