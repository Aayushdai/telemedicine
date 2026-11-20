import express from 'express';
import { applyRole } from '../controllers/doctorController.js';

const routes = express.Router();

routes.post('/applyRole', applyRole);

export default routes;
