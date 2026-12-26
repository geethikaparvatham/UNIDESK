import { Router } from 'express';
import {
  getAdminProfile,
  getMonitoringSummary,
  getAllComplaints,
  getOverdueComplaints,
  exportComplaintsCsv,
  assignComplaintToStaff,
  updateComplaint,
  deleteComplaint,
  listStaff,
  createStaff,
  bulkCreateStaff,
  updateStaff,
  deleteStaff,
  listStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  verifyOrReopenComplaint,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

// Admin profile & monitoring summary
router.get('/profile', getAdminProfile);
router.get('/summary', getMonitoringSummary);

// Staff management (pre-created accounts; individual & bulk import)
router.get('/staff', listStaff);
router.post('/staff/bulk', bulkCreateStaff);
router.post('/staff', createStaff);
router.put('/staff/:staffId', updateStaff);
router.delete('/staff/:staffId', deleteStaff);

// Student management (accounts only; never linked to complaints)
router.get('/students', listStudents);
router.post('/students', createStudent);
router.put('/students/:studentId', updateStudent);
router.delete('/students/:studentId', deleteStudent);

// Complaint queries, export, CRUD & actions
router.get('/complaints/export', exportComplaintsCsv);
router.get('/complaints/overdue', getOverdueComplaints);
router.get('/complaints', getAllComplaints);
router.put('/complaints/:complaintId', updateComplaint);
router.delete('/complaints/:complaintId', deleteComplaint);
router.patch('/complaints/:complaintId/assign', assignComplaintToStaff);
router.post('/complaints/:complaintId/verify', verifyOrReopenComplaint);

export default router;
