import express from 'express';

import {
  createNotificationController,
  getNotificationByIdController,
  getNotificationsByUserIdController,
  markNotificationAsReadController,
  getAllNotificationsController,
} from '../controllers/notification.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';

const routes = express.Router();

routes.post('/notifications', authenticateUser, createNotificationController);
routes.get('/notifications/:id', authenticateUser, getNotificationByIdController);
routes.get('/notifications/user/:userId', authenticateUser, getNotificationsByUserIdController);
routes.patch('/notifications/:id/read', authenticateUser, markNotificationAsReadController);
routes.get('/notifications', authenticateUser, getAllNotificationsController);
export default routes;
