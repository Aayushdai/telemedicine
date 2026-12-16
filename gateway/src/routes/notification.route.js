import express from 'express';

import {
  getNotificationByIdController,
  getNotificationsByUserIdController,
  markNotificationAsReadController,
} from '../controllers/notification.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';

const routes = express.Router();

routes.get('/:id', authenticateUser, getNotificationByIdController);
routes.get('/user/ID', authenticateUser, getNotificationsByUserIdController);
routes.patch('/:id/read', authenticateUser, markNotificationAsReadController);
export default routes;
