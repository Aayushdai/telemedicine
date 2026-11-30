import express from 'express';
import {
  getProfile,
  getAllPatientProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  createAppointment,
  getAppointment,
} from '../controllers/patient.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/myprofile', authenticateUser, getProfile);
router.post('/', authenticateUser, createProfile);
router.put('/:id', authenticateUser, updateProfile);
router.delete('/:id', authenticateUser, deleteProfile);
router.get('/', getAllPatientProfiles);
router.post('/appointments', authenticateUser, createAppointment);
router.get('/appointments', authenticateUser, getAppointment);

export default router;
