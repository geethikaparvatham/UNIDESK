import { Router } from 'express';
import {
  getStudentProfile,
  updateStudentProfile,
  getStudentComplaints,
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('student'));

router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfile);
router.get('/complaints', getStudentComplaints);

export default router;
