import { useState } from 'react';
import { useSesion } from '../contexto/Sesion.jsx';

export default function Ingreso() {
  const { ingresar, registrar } = useSesion();
  const [modoRegistro, setModoRegistro] = useState(false);
  const [datos, setDatos] = useState({ nombre: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await (modoRegistro ? registrar(datos) : ingresar(datos));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="app">
      <h1 style={{ marginTop: 40 }}>LeoTrack</h1>
      <p className="suave">Tu biblioteca, tu bitácora y tu progreso de lectura.</p>
      <form className="tarjeta pila" onSubmit={enviar}>
        {modoRegistro && (
          <div>
            <label>Nombre</label>
            <input value={datos.nombre} onChange={cambiar('nombre')} />
          </div>
        )}
        <div>
          <label>Correo</label>
          <input type="email" value={datos.email} onChange={cambiar('email')} />
        </div>
        <div>
          <label>Contraseña</label>
          <input type="password" value={datos.password} onChange={cambiar('password')} />
        </div>
        {error && <p className="error">{error}</p>}
        <button className="boton ancho" disabled={cargando}>
          {cargando ? 'Un momento...' : modoRegistro ? 'Crear cuenta' : 'Entrar'}
        </button>
        <button
          type="button"
          className="boton sec ancho"
          onClick={() => { setModoRegistro(!modoRegistro); setError(''); }}
        >
          {modoRegistro ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}
        </button>
      </form>
    </div>
  );
}