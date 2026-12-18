import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { tiposDe, nombreTipo } from '../constantes.js';
import { formatearFecha } from '../utilidades.js';
import LineaTiempo from './LineaTiempo.jsx';

export default function Bitacora({ lecturaId, modalidad }) {
  const [entradas, setEntradas] = useState([]);
  const [filtro, setFiltro] = useState('todo');
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState('');
  const [pagina, setPagina] = useState('');
  const [detalles, setDetalles] = useState(false);
  const [error, setError] = useState('');
  const [respondiendoA, setRespondiendoA] = useState(null);
  const [respuesta, setRespuesta] = useState({ texto: '', tipo: '' });
  const [evolucion, setEvolucion] = useState(null);

  const cargar = () => api.entradas(lecturaId).then(setEntradas).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, [lecturaId]);

  async function guardar(e) {
    e.preventDefault();
    setError('');
    try {
      await api.crearEntrada(lecturaId, { texto, tipo: tipo || null, pagina: pagina || null });
      setTexto('');
      setTipo('');
      setPagina('');
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function guardarRespuesta(e, original) {
    e.preventDefault();
    setError('');
    try {
      await api.crearEntrada(lecturaId, {
        texto: respuesta.texto,
        tipo: respuesta.tipo || null,
        entradaOrigenId: original.id,
      });
      setRespondiendoA(null);
      setRespuesta({ texto: '', tipo: '' });
      await cargar();
      setEvolucion(original.id);
    } catch (err) {
      setError(err.message);
    }
  }

  const alternarResuelta = async (entrada) => {
    await api.actualizarEntrada(entrada.id, { resuelta: !entrada.resuelta });
    cargar();
  };

  const borrar = async (entrada) => {
    if (window.confirm('¿Borrar esta nota?')) {
      await api.borrarEntrada(entrada.id);
      cargar();
    }
  };

  // Una nota tiene historia si responde a otra o si alguien le respondió
  const tieneHistoria = (en) =>
    Boolean(en.entradaOrigenId) || entradas.some((otra) => otra.entradaOrigenId === en.id);

  const fichas = [['todo', 'Todo'], ['sin_tipo', 'Sin clasificar'], ...tiposDe(modalidad)];
  const visibles = entradas.filter((en) =>
    filtro === 'todo' ? true : filtro === 'sin_tipo' ? !en.tipo : en.tipo === filtro
  );

  return (
    <div className="pila">
      <p className="suave">Es tu espacio de aprendizaje. Todo es opcional: anota solo lo que quieras.</p>

      <form className="tarjeta pila" onSubmit={guardar}>
        <textarea
          rows={3}
          placeholder="Nota rápida: lo que entiendes, una duda, una idea..."
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        {detalles && (
          <div className="fila">
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="">Sin clasificar</option>
              {tiposDe(modalidad).map(([valor, nombre]) => (
                <option key={valor} value={valor}>{nombre}</option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              placeholder="Página"
              value={pagina}
              onChange={(e) => setPagina(e.target.value)}
              style={{ maxWidth: 110 }}
            />
          </div>
        )}
        {error && <p className="error">{error}</p>}
        <div className="fila entre">
          <button className="boton">Guardar nota</button>
          <button type="button" className="boton sec" onClick={() => setDetalles(!detalles)}>
            {detalles ? 'Ocultar detalles' : 'Clasificar (opcional)'}
          </button>
        </div>
      </form>

      {evolucion && <LineaTiempo entradaId={evolucion} alCerrar={() => setEvolucion(null)} />}

      <div className="fichas">
        {fichas.map(([valor, nombre]) => (
          <button
            key={valor}
            className={`ficha ${filtro === valor ? 'activa' : ''}`}
            onClick={() => setFiltro(valor)}
          >
            {nombre}
          </button>
        ))}
      </div>

      {visibles.length === 0 && <div className="vacio">Aún no hay notas aquí.</div>}
      {visibles.map((en) => (
        <div key={en.id} className="tarjeta entrada">
          <div className="fila entre">
            <span className={`etiqueta ${en.tipo || ''}`}>{nombreTipo(en.tipo)}</span>
            <span className="suave">
              {formatearFecha(en.fecha)}{en.pagina ? ` · p. ${en.pagina}` : ''}
            </span>
          </div>
          {en.entradaOrigenId && <span className="suave">↳ Responde a una nota anterior</span>}
          <p className="texto">{en.texto}</p>

          <div className="fila" style={{ flexWrap: 'wrap' }}>
            <button
              className="boton sec"
              style={{ padding: '4px 10px', fontSize: 14 }}
              onClick={() => { setRespondiendoA(respondiendoA === en.id ? null : en.id); setRespuesta({ texto: '', tipo: '' }); }}
            >
              Responder
            </button>
            {tieneHistoria(en) && (
              <button
                className="boton sec"
                style={{ padding: '4px 10px', fontSize: 14 }}
                onClick={() => setEvolucion(en.id)}
              >
                Ver evolución
              </button>
            )}
            {en.tipo === 'pregunta' && (
              <button
                className="boton sec"
                style={{ padding: '4px 10px', fontSize: 14 }}
                onClick={() => alternarResuelta(en)}
              >
                {en.resuelta ? 'Resuelta ✓' : 'Marcar resuelta'}
              </button>
            )}
            <button className="boton peligro" onClick={() => borrar(en)}>Borrar</button>
          </div>

          {respondiendoA === en.id && (
            <form className="pila" style={{ marginTop: 8 }} onSubmit={(e) => guardarRespuesta(e, en)}>
              <textarea
                rows={3}
                autoFocus
                placeholder="¿Cómo ves esto ahora? ¿Qué descubriste?"
                value={respuesta.texto}
                onChange={(e) => setRespuesta({ ...respuesta, texto: e.target.value })}
              />
              <div className="fila">
                <select value={respuesta.tipo} onChange={(e) => setRespuesta({ ...respuesta, tipo: e.target.value })}>
                  <option value="">Sin clasificar</option>
                  {tiposDe(modalidad).map(([valor, nombre]) => (
                    <option key={valor} value={valor}>{nombre}</option>
                  ))}
                </select>
                <button className="boton">Guardar respuesta</button>
              </div>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}