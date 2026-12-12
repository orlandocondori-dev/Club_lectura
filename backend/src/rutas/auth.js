import { Router } from 'express';
import { envolver } from '../middleware/errores.js';
import { requiereSesion } from '../middleware/autenticacion.js';
import * as c from '../controladores/auth.js';

const r = Router();
r.post('/registro', envolver(c.registro));
r.post('/login', envolver(c.ingreso));
r.get('/yo', requiereSesion, envolver(c.yo));
export default r;