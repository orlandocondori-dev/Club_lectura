import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useSesion } from '../contexto/Sesion.jsx';
import BarraProgreso from '../componentes/BarraProgreso.jsx';
import TarjetaLibro from '../componentes/TarjetaLibro.jsx';
import { porcentaje } from '../utilidades.js';

export default function Inicio() {
  const { usuario, salir } = useSesion();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.resumen().then(setDatos).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="pila">
      <div className="fila entre">
        <h1>Hola, {usuario.nombre}</h1>
        <button className="boton peligro" onClick={salir}>Salir</button>
      </div>
      {error && <p className="error">{error}</p>}
      {datos && (
        <>
          <div className="tarjeta pila" style={{ gap: 6 }}>
            {datos.meta ? (
              <>
                <span className="suave">Meta {datos.meta.anio}</span>
                <strong>{datos.meta.leidos} de {datos.meta.objetivo} libros</strong>
                <BarraProgreso valor={porcentaje(datos.meta.leidos, datos.meta.objetivo)} />
              </>
            ) : (
              <>
                <span className="suave">Aún no tienes una meta este año</span>
                <Link to="/metas" className="boton sec">Crear mi meta</Link>
              </>
            )}
          </div>

          <div className="fila">
            <div className="tarjeta" style={{ flex: 1 }}>
              <strong>{datos.racha} días</strong>
              <div className="suave">de racha</div>
            </div>
            <div className="tarjeta" style={{ flex: 1 }}>
              <strong>{datos.paginasSemana}</strong>
              <div className="suave">páginas esta semana</div>
            </div>
          </div>

          <h2>Leyendo ahora</h2>
          {datos.leyendo.length === 0 ? (
            <div className="vacio">
              <p>Todavía no estás leyendo nada.</p>
              <Link to="/agregar" className="boton">Agrega un libro</Link>
            </div>
          ) : (
            datos.leyendo.map((l) => <TarjetaLibro key={l.id} lectura={l} />)
          )}
        </>
      )}
    </div>
  );
}