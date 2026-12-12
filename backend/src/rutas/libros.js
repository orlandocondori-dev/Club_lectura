import { Router } from 'express';
import { envolver } from '../middleware/errores.js';
import { requiereSesion } from '../middleware/autenticacion.js';
import * as c from '../controladores/libros.js';

const r = Router();
r.use(requiereSesion);
r.get('/', envolver(c.listar));
r.post('/', envolver(c.crear));
export default r;