import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import { connectDB, lastDbError } from '../backend/config/db.js';
import authRoutes from '../backend/routes/authRoutes.js';
import studentRoutes from '../backend/routes/studentRoutes.js';
import staffRoutes from '../backend/routes/staffRoutes.js';
import adminRoutes from '../backend/routes/adminRoutes.js';
import complaintRoutes from '../backend/routes/complaintRoutes.js';
import {
  requestLogger,
  notFoundHandler,
  errorHandler,
} from '../backend/middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local backend/.env when running outside Vercel (Vercel injects env vars directly)
dotenv.config({ path: path.resolve(__dirname, '..', 'backend', '.env') });

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(requestLogger);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Ensure MongoDB connection is ready on serverless cold starts
app.use(async (_req, _res, next) => {
  await connectDB();
  next();
});

app.get('/api', (_req, res) => {
  res.status(200).json({
    message: 'Welcome to the UniDesk Backend API',
    status: 'ok',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'ok',
    service: 'UniDesk Backend API',
    database: connected ? 'connected' : 'not_connected',
    dbName: mongoose.connection.name || 'UniDesk',
    mongoUriConfigured: Boolean(process.env.MONGO_URI),
    jwtSecretConfigured: Boolean(process.env.JWT_SECRET),
    ...(connected || !lastDbError ? {} : { dbError: lastDbError }),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/complaints', complaintRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
