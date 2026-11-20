import express from 'express';

import doctorRoute from './routes/dcotorRoutes.js';

const app = express();

app.use('/api/v1/doctor', doctorRoute);

export default app;
