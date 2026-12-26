import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import fsPromises from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import multer from 'multer';
import {
  getStaffProfile,
  getAssignedComplaints,
  getStaffOwnComplaints,
  updateAssignedComplaintStatus,
  uploadResolutionProof,
} from '../controllers/staffController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Use writable /tmp on Vercel serverless (filesystem is read-only elsewhere)
export const uploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'unidesk-uploads')
  : path.resolve(__dirname, '..', 'uploads', 'resolutions');

// Synchronous setup runs once at server startup (Module 6: sync fs operation)
fs.mkdirSync(uploadsDir, { recursive: true });

// Callback-based Multer disk storage (Module 6: callbacks & file operations)
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

export const uploadSingleFile = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/;
    if (allowed.test(file.mimetype)) return cb(null, true);
    const err = new Error('Only JPG, PNG, WEBP, GIF, and PDF files are allowed.');
    err.statusCode = 400;
    return cb(err);
  },
});

// Asynchronous Buffer magic-byte verification (Module 6: fs/promises, Buffers, async/await)
export async function validateUploadedFile(filePath, mimeType) {
  let handle;
  try {
    handle = await fsPromises.open(filePath, 'r');
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);
    if (bytesRead < 4) return false;

    if (mimeType === 'image/png') {
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    }
    if (mimeType === 'image/jpeg') {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimeType === 'image/gif') {
      return buffer.subarray(0, 4).toString('ascii') === 'GIF8';
    }
    if (mimeType === 'image/webp') {
      return (
        bytesRead >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    }
    if (mimeType === 'application/pdf') {
      return buffer.subarray(0, 4).toString('ascii') === '%PDF';
    }
    return false;
  } finally {
    if (handle) await handle.close();
  }
}

// Safely delete rejected or orphaned files asynchronously (Module 6: async error handling)
export async function removeFileSafely(filePath) {
  if (!filePath) return;
  try {
    await fsPromises.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`[UniDesk FS] Failed to remove file ${filePath}: ${err.message}`);
    }
  }
}

const router = Router();

router.use(protect, authorizeRoles('staff'));

router.get('/profile', getStaffProfile);
router.get('/complaints/assigned', getAssignedComplaints);
router.get('/complaints/mine', getStaffOwnComplaints);
router.patch('/complaints/:complaintId/status', updateAssignedComplaintStatus);
router.post('/complaints/:complaintId/proof', uploadSingleFile.single('proof'), uploadResolutionProof);

export default router;
