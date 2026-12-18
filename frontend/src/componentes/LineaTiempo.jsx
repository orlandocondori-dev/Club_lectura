import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { nombreTipo } from '../constantes.js';
import { formatearFecha } from '../utilidades.js';

export default function LineaTiempo({ entradaId, alCerrar }) {
  const [cadena, setCadena] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.cadena(entradaId).then(setCadena).catch((e) => setError(e.message));
  }, [entradaId]);

  return (
    <div className="tarjeta pila">
      <div className="fila entre">
        <strong>Cómo cambió tu comprensión</strong>
        <button className="boton peligro" onClick={alCerrar}>Cerrar</button>
      </div>
      {error && <p className="error">{error}</p>}
      {!cadena && !error && <p className="suave">Cargando...</p>}
      {cadena && (
        <div className="linea">
          {cadena.map((en) => (
            <div key={en.id} className="punto">
              <span className="suave">{formatearFecha(en.fecha)} · {nombreTipo(en.tipo)}</span>
              <p>{en.texto}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}