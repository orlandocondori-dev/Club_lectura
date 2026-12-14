import { useState } from 'react';
import { api } from '../api.js';

export default function FormularioSesion({ lecturaId, alGuardar }) {
  const [abierto, setAbierto] = useState(false);
  const [datos, setDatos] = useState({ paginasLeidas: '', minutos: '', nota: '' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      await api.crearSesion(lecturaId, datos);
      setDatos({ paginasLeidas: '', minutos: '', nota: '' });
      setAbierto(false);
      alGuardar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  if (!abierto) {
    return (
      <button className="boton ancho" onClick={() => setAbierto(true)}>
        Registrar sesión
      </button>
    );
  }

  return (
    <form className="tarjeta pila" onSubmit={guardar}>
      <div className="fila">
        <div>
          <label>Páginas leídas</label>
          <input type="number" min="0" value={datos.paginasLeidas} onChange={cambiar('paginasLeidas')} autoFocus />
        </div>
        <div>
          <label>Minutos</label>
          <input type="number" min="0" value={datos.minutos} onChange={cambiar('minutos')} />
        </div>
      </div>
      <div>
        <label>Nota rápida (opcional)</label>
        <input value={datos.nota} onChange={cambiar('nota')} />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="fila">
        <button className="boton" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar sesión'}
        </button>
        <button type="button" className="boton sec" onClick={() => setAbierto(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}