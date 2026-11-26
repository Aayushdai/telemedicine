import express from 'express';

//import doctorRoute from './routes/dcotorRoutes.js';
import AuthRoutes from './routes/auth.route.js';
import AdminRoutes from './routes/admin.route.js';

import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.use(express.json());

//app.use('/api/v1/doctor', doctorRoute);
app.use('/api/v1/auth', AuthRoutes);
app.use('/api/v1/admin', AdminRoutes);
//app.use('/api/v1/user',);

//centralized error handler
app.use(errorHandler);

export default app;
