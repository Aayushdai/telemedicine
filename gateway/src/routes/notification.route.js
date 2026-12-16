import express from 'express';

import {
  getNotificationByIdController,
  getNotificationsByUserIdController,
  markNotificationAsReadController,
  getAllNotificationsController,
} from '../controllers/notification.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';

const routes = express.Router();

routes.get('/:id', authenticateUser, getNotificationByIdController);
routes.get('/user/:userId', authenticateUser, getNotificationsByUserIdController);
routes.patch('/:id/read', authenticateUser, markNotificationAsReadController);
routes.get('/', authenticateUser, getAllNotificationsController);
export default routes;
