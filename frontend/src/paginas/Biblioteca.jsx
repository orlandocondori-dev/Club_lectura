import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ESTADOS } from '../constantes.js';
import TarjetaLibro from '../componentes/TarjetaLibro.jsx';

export default function Biblioteca() {
  const [lecturas, setLecturas] = useState(null);
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.lecturas().then(setLecturas).catch((e) => setError(e.message));
  }, []);

  const visibles = (lecturas || []).filter(
    (l) =>
      (filtro === 'todos' || l.estado === filtro) &&
      l.libro.titulo.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="pila">
      <div className="fila entre">
        <h1>Mi biblioteca</h1>
        <Link to="/agregar" className="boton">+ Libro</Link>
      </div>
      <input placeholder="Buscar libro" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      <div className="fichas">
        {[['todos', 'Todos'], ...ESTADOS].map(([valor, nombre]) => (
          <button
            key={valor}
            className={`ficha ${filtro === valor ? 'activa' : ''}`}
            onClick={() => setFiltro(valor)}
          >
            {nombre}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {lecturas && visibles.length === 0 && (
        <div className="vacio">
          <p>{lecturas.length === 0 ? 'Tu biblioteca está vacía.' : 'No hay libros con ese filtro.'}</p>
          {lecturas.length === 0 && <Link to="/agregar" className="boton">Agrega tu primer libro</Link>}
        </div>
      )}
      {visibles.map((l) => <TarjetaLibro key={l.id} lectura={l} />)}
    </div>
  );
}