import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import {
  chatAppointmentParamsSchema,
  chatPaginationQuerySchema,
  chatRoomParamsSchema,
} from '../schema/chat.schema.js';
import {
  endChatRoomController,
  getChatHistoryController,
  getChatRoomsController,
  startChatRoomController,
} from '../controllers/chat.controller.js';

const router = express.Router();

router.get(
  '/',
  authenticateUser,
  authorizeRoles(['PATIENT', 'DOCTOR']),
  validationMiddleware({ query: chatPaginationQuerySchema }),
  getChatRoomsController,
);

router.get(
  '/:appointmentId/messages',
  authenticateUser,
  authorizeRoles(['PATIENT', 'DOCTOR']),
  validationMiddleware({
    params: chatAppointmentParamsSchema,
    query: chatPaginationQuerySchema,
  }),
  getChatHistoryController,
);

router.patch(
  '/:chatRoomId/start',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ params: chatRoomParamsSchema }),
  startChatRoomController,
);

router.patch(
  '/:chatRoomId/end',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ params: chatRoomParamsSchema }),
  endChatRoomController,
);

export default router;
