import { Router } from 'express';
import { envolver } from '../middleware/errores.js';
import { requiereSesion } from '../middleware/autenticacion.js';
import { resumen } from '../controladores/resumen.js';

const r = Router();
r.get('/', requiereSesion, envolver(resumen));
export default r;