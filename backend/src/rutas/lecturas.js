import { Router } from 'express';
import { envolver } from '../middleware/errores.js';
import { requiereSesion } from '../middleware/autenticacion.js';
import * as c from '../controladores/lecturas.js';
import * as sesiones from '../controladores/sesiones.js';
import * as entradas from '../controladores/entradas.js';

const r = Router();
r.use(requiereSesion);
r.get('/', envolver(c.listar));
r.post('/', envolver(c.agregar));
r.get('/:id', envolver(c.detalle));
r.patch('/:id', envolver(c.actualizar));
r.delete('/:id', envolver(c.eliminar));
r.get('/:id/sesiones', envolver(sesiones.listar));
r.post('/:id/sesiones', envolver(sesiones.crear));
r.get('/:id/entradas', envolver(entradas.listar));
r.post('/:id/entradas', envolver(entradas.crear));
export default r;