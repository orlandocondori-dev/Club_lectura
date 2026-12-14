import { useEffect, useState } from 'react';
import { api } from '../api.js';
import BarraProgreso from '../componentes/BarraProgreso.jsx';
import { porcentaje } from '../utilidades.js';

export default function Metas() {
  const anioActual = new Date().getFullYear();
  const [metas, setMetas] = useState(null);
  const [objetivo, setObjetivo] = useState('');
  const [error, setError] = useState('');

  const cargar = () => api.metas().then(setMetas).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);

  async function guardar(e) {
    e.preventDefault();
    setError('');
    try {
      await api.guardarMeta({ anio: anioActual, librosObjetivo: objetivo });
      setObjetivo('');
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="pila">
      <h1>Mis metas</h1>
      <form className="tarjeta pila" onSubmit={guardar}>
        <label>¿Cuántos libros quieres leer en {anioActual}?</label>
        <div className="fila">
          <input
            type="number"
            min="1"
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            placeholder="Ej.: 12"
          />
          <button className="boton">Guardar</button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      {metas && metas.length === 0 && <div className="vacio">Todavía no tienes metas.</div>}
      {(metas || []).map((m) => (
        <div key={m.id} className="tarjeta pila" style={{ gap: 6 }}>
          <span className="suave">Meta {m.anio}</span>
          <strong>{m.leidos} de {m.librosObjetivo} libros</strong>
          <BarraProgreso valor={porcentaje(m.leidos, m.librosObjetivo)} />
        </div>
      ))}
    </div>
  );
}