import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from './backend/node_modules/dotenv/lib/main.js';
import express from './backend/node_modules/express/index.js';
import cors from './backend/node_modules/cors/lib/index.js';
import mongoose from './backend/node_modules/mongoose/index.js';

import { connectDB } from './backend/config/db.js';
import authRoutes from './backend/routes/authRoutes.js';
import studentRoutes from './backend/routes/studentRoutes.js';
import staffRoutes from './backend/routes/staffRoutes.js';
import adminRoutes from './backend/routes/adminRoutes.js';
import complaintRoutes from './backend/routes/complaintRoutes.js';
import {
  requestLogger,
  notFoundHandler,
  errorHandler,
} from './backend/middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.join(__dirname, 'backend');
const frontendDistDir = path.join(__dirname, 'frontend', 'dist');

dotenv.config({ path: path.join(backendDir, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  `http://localhost:${PORT}`,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
// Custom request logging middleware (Module 5: Middleware execution flow)
app.use(requestLogger);

// Parse incoming JSON and form-encoded request bodies (Module 1: Request handling)
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static resolution proof uploads
app.use('/uploads/resolutions', express.static(path.join(backendDir, 'uploads', 'resolutions')));

// API info & health check (Module 1: HTTP status code 200 & DB status)
app.get('/api', (_req, res) => {
  res.status(200).json({
    message: 'Welcome to the UniDesk Backend API',
    status: 'ok',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'UniDesk Backend API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not_connected',
    dbName: mongoose.connection.name || 'UniDesk',
  });
});

// Modular routes (Module 1: Express Router mounting)
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/complaints', complaintRoutes);

// Serve built React + Vite frontend on the SAME link (http://localhost:5000)
const hasFrontendBuild = fs.existsSync(path.join(frontendDistDir, 'index.html'));
if (hasFrontendBuild) {
  app.use(express.static(frontendDistDir));
  app.get(/^\/(?!api(?:\/|$)|uploads(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(frontendDistDir, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.status(200).json({
      message: 'Welcome to the UniDesk Backend API. Run "npm --prefix frontend run build" to serve the frontend here.',
      status: 'ok',
      health: '/api/health',
    });
  });
}

// Basic error handling middleware (Module 1: 404 & Error Handling)
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[UniDesk] Frontend + Backend running on http://localhost:${PORT}`);
    console.log(`[UniDesk API] Health check: http://localhost:${PORT}/api/health`);
  });
}

startServer();
