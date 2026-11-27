import express from 'express';
import {
  getProfile,
  getAllPatientProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
} from '../controllers/patient.controller.js';

const router = express.Router();

router.get('/:id', getProfile);
router.post('/', createProfile);
router.put('/:id', updateProfile);
router.delete('/:id', deleteProfile);
router.get('/', getAllPatientProfiles);

export default router;
