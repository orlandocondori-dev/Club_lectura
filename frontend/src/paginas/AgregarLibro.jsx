import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { MODALIDADES, ESTADOS } from '../constantes.js';

export default function AgregarLibro() {
  const navegar = useNavigate();
  const [datos, setDatos] = useState({
    titulo: '', autor: '', genero: '', paginas: '', modalidad: 'narrativa', estado: 'pendiente',
  });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      const libro = await api.crearLibro(datos);
      await api.agregarLectura({ libroId: libro.id, estado: datos.estado });
      navegar('/biblioteca');
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <form className="pila" onSubmit={guardar}>
      <h1>Agregar libro</h1>
      <div>
        <label>Título</label>
        <input value={datos.titulo} onChange={cambiar('titulo')} autoFocus />
      </div>
      <div>
        <label>Autor</label>
        <input value={datos.autor} onChange={cambiar('autor')} />
      </div>
      <div className="fila">
        <div style={{ flex: 1 }}>
          <label>Género</label>
          <input value={datos.genero} onChange={cambiar('genero')} placeholder="Ej.: Novela" />
        </div>
        <div style={{ width: 110 }}>
          <label>Páginas</label>
          <input type="number" min="0" value={datos.paginas} onChange={cambiar('paginas')} />
        </div>
      </div>
      <div>
        <label>Tipo de lectura</label>
        <select value={datos.modalidad} onChange={cambiar('modalidad')}>
          {MODALIDADES.map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
        </select>
      </div>
      <div>
        <label>Estado</label>
        <select value={datos.estado} onChange={cambiar('estado')}>
          {ESTADOS.map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      <button className="boton ancho" disabled={guardando}>
        {guardando ? 'Guardando...' : 'Guardar libro'}
      </button>
    </form>
  );
}