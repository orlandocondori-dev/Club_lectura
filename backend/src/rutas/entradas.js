import { Router } from 'express';
import { envolver } from '../middleware/errores.js';
import { requiereSesion } from '../middleware/autenticacion.js';
import * as c from '../controladores/entradas.js';

const r = Router();
r.use(requiereSesion);
r.get('/:id/cadena', envolver(c.cadena));
r.patch('/:id', envolver(c.actualizar));
r.delete('/:id', envolver(c.eliminar));
export default r;