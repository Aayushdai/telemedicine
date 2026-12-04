import express from 'express';

import doctorRoute from './routes/doctor.Routes.js';
import AuthRoutes from './routes/auth.route.js';
import AdminRoutes from './routes/admin.route.js';
import PatientRoutes from './routes/patient.route.js';
import AppointmentRoutes from './routes/appointment.route.js';
import SpecializationRoutes from './routes/specialization.routes.js';
import DoctorPackageRoutes from './routes/doctor-package.routes.js';

import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.use(express.json());

app.use('/api/v1/doctor', doctorRoute);
app.use('/api/v1/auth', AuthRoutes);
app.use('/api/v1/admin', AdminRoutes);
app.use('/api/v1/specializations', SpecializationRoutes);
app.use('/api/v1/patient', PatientRoutes);
app.use('/api/v1/appointment', AppointmentRoutes);
app.use('/api/v1/doctor-packages', DoctorPackageRoutes);

//centralized error handler
app.use(errorHandler);

export default app;
