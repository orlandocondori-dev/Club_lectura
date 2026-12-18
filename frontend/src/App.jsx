import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useSesion } from './contexto/Sesion.jsx';
import NavegacionInferior from './componentes/NavegacionInferior.jsx';
import Ingreso from './paginas/Ingreso.jsx';
import Inicio from './paginas/Inicio.jsx';
import Biblioteca from './paginas/Biblioteca.jsx';
import AgregarLibro from './paginas/AgregarLibro.jsx';
import DetalleLibro from './paginas/DetalleLibro.jsx';
import Metas from './paginas/Metas.jsx';
import Recorrido from  './paginas/Recorrido.jsx';

function RutaPrivada() {
  const { usuario, cargando } = useSesion();
  if (cargando) return <div className="app vacio">Cargando...</div>;
  if (!usuario) return <Navigate to="/ingreso" replace />;
  return (
    <div className="app">
      <Outlet />
      <NavegacionInferior />
    </div>
  );
}

export default function App() {
  const { usuario } = useSesion();
  return (
    <Routes>
      <Route path="/ingreso" element={usuario ? <Navigate to="/" replace /> : <Ingreso />} />
      <Route element={<RutaPrivada />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/agregar" element={<AgregarLibro />} />
        <Route path="/libro/:id" element={<DetalleLibro />} />
        <Route path="/libro/:id/recorrido" element={<Recorrido />} />
        <Route path="/metas" element={<Metas />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}