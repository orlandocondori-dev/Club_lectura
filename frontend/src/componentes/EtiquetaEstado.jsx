import { nombreEstado } from '../constantes.js';

export default function EtiquetaEstado({ estado }) {
  return <span className={`etiqueta ${estado}`}>{nombreEstado(estado)}</span>;
}