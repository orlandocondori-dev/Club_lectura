import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const Contexto = createContext(null);
export const useSesion = () => useContext(Contexto);

export function ProveedorSesion({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al abrir la app, si hay una llave guardada, comprueba quién es
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setCargando(false);
      return;
    }
    api.yo()
      .then(setUsuario)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setCargando(false));
  }, []);

  const entrar = async (accion, datos) => {
    const { token, usuario } = await accion(datos);
    localStorage.setItem('token', token);
    setUsuario(usuario);
  };

  const salir = () => {
    localStorage.removeItem('token');
    setUsuario(null);
  };

  return (
    <Contexto.Provider
      value={{
        usuario,
        cargando,
        salir,
        ingresar: (d) => entrar(api.ingresar, d),
        registrar: (d) => entrar(api.registrar, d),
      }}
    >
      {children}
    </Contexto.Provider>
  );
}