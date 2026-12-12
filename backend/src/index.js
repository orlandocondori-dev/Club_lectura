import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import auth from './rutas/auth.js';
import libros from './rutas/libros.js';
import lecturas from './rutas/lecturas.js';
import entradas from './rutas/entradas.js';
import metas from './rutas/metas.js';
import resumen from './rutas/resumen.js';
import { manejarErrores } from './middleware/errores.js';

if (!process.env.JWT_SECRETO) {
  console.error('Falta JWT_SECRETO en el archivo .env');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/salud', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/libros', libros);
app.use('/api/lecturas', lecturas);
app.use('/api/entradas', entradas);
app.use('/api/metas', metas);
app.use('/api/resumen', resumen);
app.use(manejarErrores);

const puerto = process.env.PUERTO || 3000;
app.listen(puerto, () => console.log(`LeoTrack API lista en http://localhost:${puerto}`));