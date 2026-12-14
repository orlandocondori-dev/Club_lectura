import { Link } from 'react-router-dom';
import BarraProgreso from './BarraProgreso.jsx';
import EtiquetaEstado from './EtiquetaEstado.jsx';
import { porcentaje } from '../utilidades.js';

export default function TarjetaLibro({ lectura }) {
  const { libro, estado, paginasLeidas } = lectura;
  return (
    <Link to={`/libro/${lectura.id}`} className="tarjeta pila" style={{ gap: 6 }}>
      <div className="fila entre">
        <div>
          <strong>{libro.titulo}</strong>
          <div className="suave">{libro.autor.nombre}</div>
        </div>
        <EtiquetaEstado estado={estado} />
      </div>
      {estado === 'leyendo' && libro.paginas > 0 && (
        <>
          <BarraProgreso valor={porcentaje(paginasLeidas, libro.paginas)} />
          <span className="suave">{paginasLeidas} de {libro.paginas} páginas</span>
        </>
      )}
    </Link>
  );
}