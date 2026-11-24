import express from 'express';

import doctorRoute from './routes/dcotorRoutes.js';
import userRoutes from './routes/User.route.js';

const app = express();
app.use(express.json());

app.use('/api/v1/doctor', doctorRoute);
app.use('/api/users', userRoutes);

export default app;
