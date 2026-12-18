import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { ESTADOS, MODALIDADES } from '../constantes.js';
import { formatearFecha, porcentaje } from '../utilidades.js';
import BarraProgreso from '../componentes/BarraProgreso.jsx';
import FormularioSesion from '../componentes/FormularioSesion.jsx';
import Bitacora from '../componentes/Bitacora.jsx';

export default function DetalleLibro() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [lectura, setLectura] = useState(null);
  const [error, setError] = useState('');

  const cargar = () => api.lectura(id).then(setLectura).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, [id]);

  async function actualizar(cambios) {
    try {
      await api.actualizarLectura(id, cambios);
      cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  async function eliminar() {
    if (!window.confirm('¿Quitar este libro de tu biblioteca? Se borrarán tus notas y sesiones.')) return;
    await api.eliminarLectura(id);
    navegar('/biblioteca');
  }

  if (error && !lectura) return <p className="error">{error}</p>;
  if (!lectura) return <div className="vacio">Cargando...</div>;

  const { libro } = lectura;
  const modalidad = MODALIDADES.find(([k]) => k === libro.modalidad)?.[1];

  return (
    <div className="pila">
      <div>
        <h1>{libro.titulo}</h1>
        <p className="suave">
          {libro.autor.nombre} · {libro.genero.nombre} · {modalidad}
          {libro.paginas ? ` · ${libro.paginas} págs.` : ''}
        </p>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="tarjeta pila">
        <div className="fila entre">
          <label style={{ margin: 0 }}>Estado</label>
          <select
            style={{ width: 'auto' }}
            value={lectura.estado}
            onChange={(e) => actualizar({ estado: e.target.value })}
          >
            {ESTADOS.map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
          </select>
        </div>
        <div className="fila entre">
          <label style={{ margin: 0 }}>Calificación</label>
          <span className="estrellas">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                aria-label={`${n} estrellas`}
                className={n <= (lectura.calificacion || 0) ? 'llena' : ''}
                onClick={() => actualizar({ calificacion: n === lectura.calificacion ? null : n })}
              >
                ★
              </button>
            ))}
          </span>
        </div>
        {libro.paginas > 0 && (
          <>
            <BarraProgreso valor={porcentaje(lectura.paginasLeidas, libro.paginas)} />
            <span className="suave">{lectura.paginasLeidas} de {libro.paginas} páginas leídas</span>
          </>
        )}
      </div>

      <FormularioSesion lecturaId={lectura.id} alGuardar={cargar} />
      <Link to={`/libro/${lectura.id}/recorrido`} className="boton sec">Ver recorrido del libro</Link>
      <h2>Bitacora</h2>
      <Bitacora lecturaId={lectura.id} modalidad={libro.modalidad} />

      <h2>Sesiones de lectura</h2>
      {lectura.sesiones.length === 0 && <div className="vacio">Aún no registras sesiones de lectura.</div>}
      {lectura.sesiones.map((s) => (
        <div key={s.id} className="tarjeta">
          <div className="fila entre">
            <strong>{s.paginasLeidas} págs. · {s.minutos} min</strong>
            <span className="suave">{formatearFecha(s.fecha)}</span>
          </div>
          {s.nota && <p className="suave" style={{ margin: '4px 0 0' }}>{s.nota}</p>}
        </div>
      ))}

      <button className="boton peligro" onClick={eliminar}>Quitar de mi biblioteca</button>
    </div>
  );
}