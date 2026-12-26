import { Router } from 'express';
import {
  createComplaint,
  getFacultyDirectory,
  getMyComplaints,
  getMyComplaintNotifications,
  sendFormalMessageToComplaint,
  getComplaintById,
  getPublicStats,
  streamComplaintFile,
} from '../controllers/complaintController.js';
import { getComplaintHistory } from '../controllers/complaintHistoryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { uploadSingleFile } from './staffRoutes.js';

const router = Router();

// Public aggregate counts for the landing page (no complaint details or submitter info)
router.get('/public-stats', getPublicStats);

router.use(protect);

// Safe faculty list for complaint routing (no email/phone/password exposed)
router.get('/faculty', authorizeRoles('student', 'staff'), getFacultyDirectory);

// Students and Staff can raise complaints (optional supporting document via multipart/form-data); Admin cannot.
router.post('/', authorizeRoles('student', 'staff'), uploadSingleFile.single('attachment'), createComplaint);

// Only the original submitter can list/track their own complaints and resolution notifications.
router.get('/mine', authorizeRoles('student', 'staff'), getMyComplaints);
router.get('/my-notifications', authorizeRoles('student', 'staff'), getMyComplaintNotifications);

// Stream uploaded complaint file (attachment or resolution proof)
router.get('/:complaintId/files/:filename', streamComplaintFile);

// Staff or Admin sends a formal message directly to a Complaint ID (submitter stays anonymous)
router.post('/:complaintId/message', authorizeRoles('staff', 'admin'), sendFormalMessageToComplaint);

// Complaint details & history (strict ownership/role/anonymity enforced in controllers).
router.get('/:complaintId/history', getComplaintHistory);
router.get('/:complaintId', getComplaintById);

export default router;
