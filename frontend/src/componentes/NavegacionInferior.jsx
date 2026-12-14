import { NavLink } from 'react-router-dom';

const enlaces = [
  ['/', 'Inicio'],
  ['/biblioteca', 'Biblioteca'],
  ['/metas', 'Metas'],
];

export default function NavegacionInferior() {
  return (
    <nav className="nav">
      <div>
        {enlaces.map(([ruta, texto]) => (
          <NavLink key={ruta} to={ruta} end={ruta === '/'} className={({ isActive }) => (isActive ? 'activo' : '')}>
            {texto}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}