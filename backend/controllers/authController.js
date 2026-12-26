import mongoose from 'mongoose';
import Student from '../models/Student.js';
import Staff from '../models/Staff.js';
import Admin from '../models/Admin.js';
import { generateToken } from '../utils/generateToken.js';

function sanitizeUser(userDoc) {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.__v;
  return obj;
}

function sanitizeStudentSession(studentDoc) {
  return {
    id: studentDoc.studentId,
    _id: studentDoc._id,
    studentId: studentDoc.studentId,
    name: studentDoc.name,
    email: studentDoc.email,
    department: studentDoc.department || '',
    course: studentDoc.course || '',
    year: studentDoc.year || '',
    hostel: studentDoc.hostel || '',
    role: studentDoc.role,
    status: studentDoc.status,
  };
}

export async function registerStudent(req, res, next) {
  try {
    const studentId = String(req.body?.studentId || '').trim().toUpperCase();
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const phoneDigits = String(req.body?.phone || '').replace(/\D/g, '').slice(-10);
    const { department, course, year, hostel } = req.body || {};

    if (!studentId || !name || !email || !password || !phoneDigits) {
      return res.status(400).json({
        message: 'studentId, name, email, password, and phone are required.',
      });
    }
    if (!/^[A-Z0-9-]{4,24}$/.test(studentId)) {
      return res.status(400).json({ message: 'Invalid studentId format.' });
    }
    if (name.length < 3 || !/^[A-Za-z\s]+$/.test(name)) {
      return res.status(400).json({ message: 'Name must contain alphabets only (minimum 3 letters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return res.status(400).json({ message: 'Phone number must start with 9, 8, 7, or 6 and be 10 digits.' });
    }

    const existing = await Student.findOne({ $or: [{ email }, { studentId }] });
    if (existing) {
      return res.status(409).json({ message: 'A student with this email or studentId already exists.' });
    }

    const student = await Student.create({
      studentId,
      name,
      email,
      password,
      phone: phoneDigits,
      department: String(department || '').trim(),
      course: String(course || '').trim(),
      year: String(year || '').trim(),
      hostel: String(hostel || '').trim(),
      role: 'student', // Always forced server-side; public users cannot choose a role
    });

    const token = generateToken({ id: student._id, role: 'student' });
    return res.status(201).json({
      message: 'Student account registered successfully.',
      token,
      user: sanitizeUser(student),
    });
  } catch (err) {
    return next(err);
  }
}

// Public student registration from RegisterPage.jsx (POST /api/auth/register).
export async function registerStudentFromPortal(req, res, next) {
  try {
    const registrationId = String(
      req.body?.registrationId || req.body?.studentId || req.body?.systemId || ''
    )
      .trim()
      .toUpperCase();
    const fullName = String(req.body?.fullName || req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phoneDigits = String(req.body?.contactNumber || req.body?.phone || '')
      .replace(/\D/g, '')
      .slice(-10);
    const password = String(req.body?.password || '');

    if (!registrationId || !fullName || !email || !phoneDigits || !password) {
      return res.status(400).json({
        message: 'Registration ID, Full Name, Email ID, Contact Number, and Password are required.',
      });
    }
    if (!/^[A-Z0-9-]{4,24}$/.test(registrationId)) {
      return res.status(400).json({
        message: 'Please enter a valid Registration ID (e.g., 252U1R****).',
      });
    }
    if (fullName.length < 3 || !/^[A-Za-z\s]+$/.test(fullName)) {
      return res.status(400).json({
        message: 'Full Name must contain alphabets only (minimum 3 letters).',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.',
      });
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return res.status(400).json({
        message: 'Contact number must start with 9, 8, 7, or 6 and be exactly 10 digits.',
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters.',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'Database connection is unavailable. Please try again shortly.',
      });
    }

    const existing = await Student.findOne({
      $or: [{ studentId: registrationId }, { email }],
    });
    if (existing) {
      const conflictField =
        existing.studentId === registrationId ? 'Registration ID' : 'Email ID';
      return res.status(409).json({
        message: `A student account with this ${conflictField} already exists.`,
      });
    }

    // Password is automatically hashed with bcryptjs by Student pre('save') middleware
    const student = await Student.create({
      studentId: registrationId,
      name: fullName,
      email,
      password,
      phone: phoneDigits,
      role: 'student',
      status: 'Active',
    });
    const token = generateToken({ id: student._id, role: 'student' });

    return res.status(201).json({
      message: 'Student account registered successfully.',
      token,
      user: sanitizeStudentSession(student),
    });
  } catch (err) {
    return next(err);
  }
}

export async function loginStudent(req, res, next) {
  try {
    const email = req.body?.email ? String(req.body.email).trim().toLowerCase() : '';
    const studentId = String(req.body?.studentId || req.body?.registrationId || '')
      .trim()
      .toUpperCase();
    const password = String(req.body?.password || '');

    if ((!email && !studentId) || !password) {
      return res.status(400).json({
        message: 'Email (or Registration ID) and password are required.',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'Database connection is unavailable. Please try again shortly.',
      });
    }

    const query = email ? { email } : { studentId };

    // Explicitly include password hash because Student schema sets select: false
    const student = await Student.findOne(query).select('+password');
    if (!student || !student.password || !(await student.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid student credentials.' });
    }
    if (student.status === 'Inactive') {
      return res.status(403).json({ message: 'This student account is inactive.' });
    }

    const token = generateToken({ id: student._id, role: 'student' });
    return res.json({ token, user: sanitizeStudentSession(student) });
  } catch (err) {
    return next(err);
  }
}

// Student login using Registration ID (studentId) + Phone Number against MongoDB `students` collection.
export async function loginStudentByIdAndPhone(req, res, next) {
  try {
    const rawRegId = req.body?.registrationId ?? '';
    const rawPhone = req.body?.phone ?? '';

    const registrationId = String(rawRegId).trim().toUpperCase();
    const phoneDigits = String(rawPhone).replace(/\D/g, '').slice(-10);

    if (!registrationId || !phoneDigits) {
      return res.status(400).json({
        message: 'Registration ID and Phone Number are required.',
      });
    }
    if (!/^[A-Z0-9-]{4,24}$/.test(registrationId)) {
      return res.status(400).json({
        message: 'Please enter a valid Registration ID.',
      });
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return res.status(400).json({
        message: 'Phone number must start with 9, 8, 7, or 6 and be exactly 10 digits.',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'Database connection is unavailable. Please try again shortly.',
      });
    }

    // Strictly query the `students` collection only (Staff/Admin cannot log in here).
    const student = await Student.findOne({ studentId: registrationId }).select('-password');
    if (!student || student.role !== 'student') {
      return res.status(401).json({
        message: 'Invalid Registration ID or Phone Number.',
      });
    }

    const storedPhoneDigits = String(student.phone || '').replace(/\D/g, '').slice(-10);
    if (!storedPhoneDigits || storedPhoneDigits !== phoneDigits) {
      return res.status(401).json({
        message: 'Invalid Registration ID or Phone Number.',
      });
    }

    if (student.status === 'Inactive') {
      return res.status(403).json({
        message: 'This student account is currently inactive.',
      });
    }

    const token = generateToken({ id: student._id, role: 'student' });
    return res.status(200).json({
      token,
      user: sanitizeStudentSession(student),
    });
  } catch (err) {
    return next(err);
  }
}

// Reset student password after verifying Registration ID, Email ID, and Phone Number.
export async function resetStudentPassword(req, res, next) {
  try {
    const registrationId = String(req.body?.registrationId || req.body?.studentId || '')
      .trim()
      .toUpperCase();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phoneDigits = String(req.body?.phone || '').replace(/\D/g, '').slice(-10);
    const newPassword = String(req.body?.newPassword || req.body?.password || '');

    if (!registrationId || !email || !phoneDigits || !newPassword) {
      return res.status(400).json({
        message: 'Registration ID, Email ID, Phone Number, and New Password are required.',
      });
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return res.status(400).json({
        message: 'Phone number must be a valid 10-digit number.',
      });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters.',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'Database connection is unavailable. Please try again shortly.',
      });
    }

    const student = await Student.findOne({ studentId: registrationId, email }).select('+password');
    const storedPhoneDigits = String(student?.phone || '').replace(/\D/g, '').slice(-10);
    if (!student || student.role !== 'student' || storedPhoneDigits !== phoneDigits) {
      return res.status(400).json({
        message: 'Account details do not match. Please verify your Registration ID, Email ID, and Phone Number.',
      });
    }

    student.password = newPassword; // Automatically hashed by Student pre('save') hook
    await student.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now sign in.',
    });
  } catch (err) {
    return next(err);
  }
}

// Staff accounts are pre-created — login only (self-registration disabled).
export async function loginStaff(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const staff = await Staff.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!staff || !(await staff.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid staff credentials.' });
    }
    if (staff.status === 'Inactive') {
      return res.status(403).json({ message: 'This staff account is inactive.' });
    }

    const token = generateToken({ id: staff._id, role: 'staff' });
    return res.json({ token, user: sanitizeUser(staff) });
  } catch (err) {
    return next(err);
  }
}

// Admin accounts are pre-created — login only (self-registration disabled).
export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }
    if (admin.status === 'Inactive') {
      return res.status(403).json({ message: 'This admin account is inactive.' });
    }

    const token = generateToken({ id: admin._id, role: 'admin' });
    return res.json({ token, user: sanitizeUser(admin) });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res) {
  return res.json({ user: req.user, role: req.userRole });
}
