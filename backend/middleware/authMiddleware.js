import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';
import Staff from '../models/Staff.js';
import Admin from '../models/Admin.js';

const MODEL_BY_ROLE = {
  student: Student,
  staff: Staff,
  admin: Admin,
};

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Missing Bearer token.' });
    }

    const token = authHeader.slice(7).trim();
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: 'Server JWT_SECRET is not configured.' });
    }

    const decoded = jwt.verify(token, secret);
    const Model = MODEL_BY_ROLE[decoded.role];
    if (!Model) {
      return res.status(401).json({ message: 'Invalid token role.' });
    }

    // Fetch user from the matching collection while excluding password and internal __v
    const user = await Model.findById(decoded.id).select('-password -__v');
    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists.' });
    }
    if (user.status === 'Inactive') {
      return res.status(403).json({ message: 'This account is currently inactive.' });
    }

    req.user = user;
    req.userRole = decoded.role;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}
