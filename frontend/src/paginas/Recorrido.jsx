import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, descargarWord } from '../api.js';
import { nombreTipo, nombreEstado } from '../constantes.js';
import { formatearFecha } from '../utilidades.js';

function Nota({ e }) {
  return (
    <div>
      <span className="suave">
        {formatearFecha(e.fecha)} · {nombreTipo(e.tipo)}{e.pagina ? ` · p. ${e.pagina}` : ''}
      </span>
      <p style={{ whiteSpace: 'pre-wrap', margin: '2px 0 0' }}>{e.texto}</p>
    </div>
  );
}

export default function Recorrido() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [conclusion, setConclusion] = useState('');
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.recorrido(id)
      .then((x) => { setD(x); setConclusion(x.conclusion); })
      .catch((e) => setError(e.message));
  }, [id]);

  async function guardarConclusion() {
    try {
      await api.actualizarLectura(id, { resena: conclusion });
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2000);
    } catch (e) {
      setError(e.message);
    }
  }

  async function bajarWord() {
    try {
      await descargarWord(id, `Recorrido - ${d.libro.titulo}`);
    } catch (e) {
      setError(e.message);
    }
  }

  if (error && !d) return <p className="error">{error}</p>;
  if (!d) return <div className="vacio">Cargando...</div>;

  const vacio =
    !d.cadenas.length && !d.notas.length && !d.citas.length &&
    !d.preguntasAbiertas.length && !d.preguntasResueltas.length;

  return (
    <div className="pila">
      <div className="no-imprimir pila">
        <Link to={`/libro/${id}`} className="boton sec">← Volver al libro</Link>
        <div className="fila">
          <button className="boton" onClick={() => window.print()}>Guardar como PDF</button>
          <button className="boton sec" onClick={bajarWord}>Descargar Word</button>
        </div>
        {error && <p className="error">{error}</p>}
      </div>

      <div>
        <h1>{d.libro.titulo}</h1>
        <p className="suave">{d.libro.autor} · {d.libro.genero}</p>
        <p className="suave">
          {nombreEstado(d.lectura.estado)}
          {d.lectura.fechaInicio ? ` · Desde ${formatearFecha(d.lectura.fechaInicio)}` : ''}
          {d.lectura.fechaFin ? ` · Hasta ${formatearFecha(d.lectura.fechaFin)}` : ''}
        </p>
      </div>

      <div className="tarjeta">
        {d.resumen.sesiones} sesiones · {d.resumen.paginasLeidas} páginas · {d.resumen.minutos} minutos · {d.resumen.notas} notas
      </div>

      {vacio && (
        <div className="vacio">Aún no hay notas. El recorrido se arma solo con lo que vayas anotando en la bitácora.</div>
      )}

      {d.cadenas.length > 0 && (
        <>
          <h2>Cómo evolucionaron tus ideas</h2>
          {d.cadenas.map((cadena, i) => (
            <div key={i} className="tarjeta">
              <div className="linea">
                {cadena.map((e) => (
                  <div key={e.id} className="punto"><Nota e={e} /></div>
                ))}
              </div>
            </div>
          ))}
        </>
      )}

      {d.notas.length > 0 && (
        <>
          <h2>Durante la lectura</h2>
          {d.notas.map((e) => <div key={e.id} className="tarjeta"><Nota e={e} /></div>)}
        </>
      )}

      {(d.preguntasResueltas.length > 0 || d.preguntasAbiertas.length > 0) && (
        <>
          <h2>Preguntas</h2>
          {d.preguntasResueltas.length > 0 && <p className="suave">Resueltas ✓</p>}
          {d.preguntasResueltas.map((e) => <div key={e.id} className="tarjeta"><Nota e={e} /></div>)}
          {d.preguntasAbiertas.length > 0 && <p className="suave">Abiertas</p>}
          {d.preguntasAbiertas.map((e) => <div key={e.id} className="tarjeta"><Nota e={e} /></div>)}
        </>
      )}

      {d.citas.length > 0 && (
        <>
          <h2>Citas favoritas</h2>
          {d.citas.map((e) => <div key={e.id} className="tarjeta"><Nota e={e} /></div>)}
        </>
      )}

      <h2>Mi conclusión final</h2>
      <div className="no-imprimir pila">
        <textarea
          rows={5}
          placeholder="Qué entendí al principio, qué descubrí y cuál es mi conclusión..."
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
        />
        <div className="fila">
          <button className="boton" onClick={guardarConclusion}>Guardar conclusión</button>
          {guardado && <span className="suave">Guardada ✓</span>}
        </div>
      </div>
      <p className="solo-imprimir" style={{ whiteSpace: 'pre-wrap' }}>{conclusion}</p>
    </div>
  );
}