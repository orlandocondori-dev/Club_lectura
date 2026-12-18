async function pedir(ruta, metodo = 'GET', cuerpo) {
  const token = localStorage.getItem('token');
  const respuesta = await fetch('/api' + ruta, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(datos.error || 'Algo salió mal. Intenta de nuevo.');
  return datos;
}

export const api = {
  registrar: (d) => pedir('/auth/registro', 'POST', d),
  ingresar: (d) => pedir('/auth/login', 'POST', d),
  yo: () => pedir('/auth/yo'),
  resumen: () => pedir('/resumen'),
  lecturas: () => pedir('/lecturas'),
  lectura: (id) => pedir(`/lecturas/${id}`),
  agregarLectura: (d) => pedir('/lecturas', 'POST', d),
  actualizarLectura: (id, d) => pedir(`/lecturas/${id}`, 'PATCH', d),
  eliminarLectura: (id) => pedir(`/lecturas/${id}`, 'DELETE'),
  crearLibro: (d) => pedir('/libros', 'POST', d),
  crearSesion: (id, d) => pedir(`/lecturas/${id}/sesiones`, 'POST', d),
  entradas: (id) => pedir(`/lecturas/${id}/entradas`),
  crearEntrada: (id, d) => pedir(`/lecturas/${id}/entradas`, 'POST', d),
  actualizarEntrada: (id, d) => pedir(`/entradas/${id}`, 'PATCH', d),
  borrarEntrada: (id) => pedir(`/entradas/${id}`, 'DELETE'),
  cadena: (id) => pedir(`/entradas/${id}/cadena`),
  recorrido: (id) => pedir(`/lecturas/${id}/recorrido`),
  metas: () => pedir('/metas'),
  guardarMeta: (d) => pedir('/metas', 'POST', d),
};

// Descarga el recorrido como archivo Word
export async function descargarWord(id, nombre) {
  const token = localStorage.getItem('token');
  const respuesta = await fetch(`/api/lecturas/${id}/recorrido/word`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!respuesta.ok) throw new Error('No se pudo generar el documento');
  const url = URL.createObjectURL(await respuesta.blob());
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `${nombre}.docx`;
  enlace.click();
  URL.revokeObjectURL(url);
}