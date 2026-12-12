export class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

export const envolver = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function manejarErrores(err, req, res, next) {
  if (!err.estado) console.error(err);
  res.status(err.estado || 500).json({
    error: err.estado ? err.message : 'Error interno del servidor',
  });
}