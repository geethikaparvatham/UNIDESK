import { Router } from 'express';
import {
  registerStudent,
  registerStudentFromPortal,
  loginStudent,
  loginStudentByIdAndPhone,
  resetStudentPassword,
  loginStaff,
  loginAdmin,
  getMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Student self-registration & login
router.post('/student/register', registerStudent);
router.post('/register', registerStudentFromPortal);
router.post('/student/login', loginStudent);
router.post('/student-login', loginStudentByIdAndPhone);
router.post('/student/reset-password', resetStudentPassword);

// Staff & Admin self-registration is disabled — login only
router.post('/staff/login', loginStaff);
router.post('/admin/login', loginAdmin);

// Current authenticated user
router.get('/me', protect, getMe);

export default router;
