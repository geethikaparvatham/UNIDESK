import { Readable, Transform } from 'node:stream';
import bcrypt from 'bcryptjs';
import Student from '../models/Student.js';
import Staff from '../models/Staff.js';
import AcademicComplaint, { COMPLAINT_STATUSES } from '../models/AcademicComplaint.js';
import NonAcademicComplaint from '../models/NonAcademicComplaint.js';
import ComplaintHistory from '../models/ComplaintHistory.js';
import { recordComplaintHistory } from './complaintHistoryController.js';

function escapeCsv(value) {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

// Escape user input before building a case-insensitive RegExp (prevents regex errors/injection)
function escapeRegex(text) {
  return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findComplaintByCode(complaintId) {
  const code = String(complaintId || '').trim().toUpperCase();
  const isAcademic = code.startsWith('UDK-ACAD-');
  const Model = isAcademic ? AcademicComplaint : NonAcademicComplaint;
  let doc = await Model.findOne({ complaintId: code });
  if (!doc) {
    const Fallback = isAcademic ? NonAcademicComplaint : AcademicComplaint;
    doc = await Fallback.findOne({ complaintId: code });
  }
  return doc;
}

export async function getAdminProfile(req, res) {
  return res.json({ admin: req.user });
}

// Module 9: Query, filter, case-insensitive search, sort, and overdue retrieval.
// Submitter identity is strictly omitted for anonymity.
export async function getAllComplaints(req, res, next) {
  try {
    const {
      sector,
      status,
      category,
      search,
      overdue,
      sortBy = 'submissionDate',
      order = 'desc',
    } = req.query;

    if (sector && !['Academic', 'Non-Academic'].includes(sector)) {
      return res.status(400).json({
        success: false,
        message: 'sector must be "Academic" or "Non-Academic".',
      });
    }
    if (status && !COMPLAINT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${COMPLAINT_STATUSES.join(', ')}.`,
      });
    }
    if (!['submissionDate', 'dueDate'].includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: 'sortBy must be "submissionDate" or "dueDate".',
      });
    }

    const query = {};
    if (status) query.status = status;
    if (category) query.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    if (search) query.complaintId = new RegExp(escapeRegex(search.trim()), 'i');
    if (overdue === 'true') {
      query.status = status ? status : { $nin: ['Resolved', 'Rejected'] };
      query.dueDate = { $lt: new Date() };
    }

    const sortDir = order === 'asc' ? 1 : -1;
    const queries = [];
    if (!sector || sector === 'Academic') {
      queries.push(
        AcademicComplaint.find(query)
          .populate('assignedStaff', 'staffId name department designation')
      );
    }
    if (!sector || sector === 'Non-Academic') {
      queries.push(
        NonAcademicComplaint.find(query)
          .populate('assignedStaff', 'staffId name department designation')
      );
    }

    const results = await Promise.all(queries);
    const complaints = results
      .flat()
      .sort((a, b) => {
        const valA = new Date(a[sortBy] || a.createdAt).getTime();
        const valB = new Date(b[sortBy] || b.createdAt).getTime();
        return (valA - valB) * sortDir;
      })
      .map((doc) => doc.toAnonymousJSON());

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (err) {
    return next(err);
  }
}

// Retrieve only overdue open complaints across both collections (sorted by earliest dueDate)
export async function getOverdueComplaints(req, res, next) {
  try {
    const query = {
      status: { $nin: ['Resolved', 'Rejected'] },
      dueDate: { $lt: new Date() },
    };
    const [academic, nonAcademic] = await Promise.all([
      AcademicComplaint.find(query).populate('assignedStaff', 'staffId name department designation'),
      NonAcademicComplaint.find(query).populate('assignedStaff', 'staffId name department designation'),
    ]);

    const complaints = [...academic, ...nonAcademic]
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .map((doc) => doc.toAnonymousJSON());

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (err) {
    return next(err);
  }
}

// Admin dashboard monitoring summary (pending, assigned, in progress, resolved, overdue)
export async function getMonitoringSummary(_req, res, next) {
  try {
    const now = new Date();
    const [academic, nonAcademic] = await Promise.all([
      AcademicComplaint.find().select('status dueDate sector').lean(),
      NonAcademicComplaint.find().select('status dueDate sector').lean(),
    ]);
    const all = [...academic, ...nonAcademic];
    const overdue = all.filter(
      (c) => !['Resolved', 'Rejected'].includes(c.status) && c.dueDate && new Date(c.dueDate) < now
    ).length;

    return res.status(200).json({
      success: true,
      summary: {
        total: all.length,
        pending: all.filter((c) => c.status === 'Pending').length,
        assigned: all.filter((c) => c.status === 'Assigned').length,
        inProgress: all.filter((c) => c.status === 'In Progress').length,
        resolved: all.filter((c) => c.status === 'Resolved').length,
        rejected: all.filter((c) => c.status === 'Rejected').length,
        overdue,
        academic: academic.length,
        nonAcademic: nonAcademic.length,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// Admin Update complaint record (status, priority, department)
export async function updateComplaint(req, res, next) {
  try {
    const complaint = await findComplaintByCode(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    const { status, priority, department, remarks = '' } = req.body || {};
    if (status !== undefined) {
      if (status === 'Rejected') {
        return res.status(400).json({
          success: false,
          message: 'Complaints cannot be rejected. Please assign or resolve the complaint.',
        });
      }
      if (!COMPLAINT_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Allowed: ${COMPLAINT_STATUSES.join(', ')}.`,
        });
      }
      complaint.status = status;
      if (status === 'Resolved' && !complaint.resolvedAt) complaint.resolvedAt = new Date();
    }
    if (priority !== undefined) {
      if (!['Low', 'Medium', 'High', 'Critical'].includes(priority)) {
        return res.status(400).json({ success: false, message: 'Invalid priority value.' });
      }
      complaint.priority = priority;
    }
    if (department !== undefined) complaint.department = String(department).trim();

    await complaint.save();
    await recordComplaintHistory({
      complaintId: complaint.complaintId,
      sector: complaint.sector,
      status: complaint.status,
      action: 'Complaint Updated by Admin',
      remarks: remarks || 'Complaint record updated.',
      actorRole: 'admin',
      actorRef: req.user._id,
      actorLabel: req.user.name,
    });

    return res.status(200).json({ success: true, complaint: complaint.toAnonymousJSON() });
  } catch (err) {
    return next(err);
  }
}

// Admin Delete complaint record and its history
export async function deleteComplaint(req, res, next) {
  try {
    const code = String(req.params.complaintId || '').trim().toUpperCase();
    let deleted = await AcademicComplaint.findOneAndDelete({ complaintId: code });
    if (!deleted) {
      deleted = await NonAcademicComplaint.findOneAndDelete({ complaintId: code });
    }
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    await ComplaintHistory.deleteMany({ complaintId: code });
    return res.status(200).json({ success: true, message: `Complaint ${code} deleted.` });
  } catch (err) {
    return next(err);
  }
}

// Shared staff account validator (used by both single create and bulk import)
function validateStaffInput(raw, index = null) {
  const rowPrefix = index !== null ? `Row ${index + 1}: ` : '';
  const staffId = String(raw?.staffId || raw?.employeeId || '').trim().toUpperCase();
  const name = String(raw?.name || '').trim();
  const email = String(raw?.email || '').trim().toLowerCase();
  const password = String(raw?.password || '');
  const department = String(raw?.department || '').trim();
  const designation = String(raw?.designation || 'Resolution Officer').trim();
  const specialty = String(raw?.specialty || 'Academic').trim();
  const phone = String(raw?.phone || '').trim();
  const office = String(raw?.office || '').trim();
  const status = String(raw?.status || 'Active').trim();

  if (!staffId || !name || !email || !password || !department) {
    return {
      ok: false,
      error: `${rowPrefix}staffId (or employeeId), name, email, password, and department are required.`,
    };
  }
  if (!/^[A-Z0-9-]{3,24}$/.test(staffId)) {
    return { ok: false, error: `${rowPrefix}Invalid staffId "${staffId}" (use 3-24 letters, digits, or hyphens).` };
  }
  if (name.length < 2) {
    return { ok: false, error: `${rowPrefix}name must be at least 2 characters.` };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: `${rowPrefix}Invalid email address "${email}".` };
  }
  if (password.length < 6) {
    return { ok: false, error: `${rowPrefix}password must be at least 6 characters.` };
  }
  if (!['Academic', 'Non-Academic', 'Both'].includes(specialty)) {
    return { ok: false, error: `${rowPrefix}specialty must be Academic, Non-Academic, or Both.` };
  }
  if (!['Active', 'Inactive'].includes(status)) {
    return { ok: false, error: `${rowPrefix}status must be Active or Inactive.` };
  }
  if (phone && phone.replace(/\D/g, '').length < 10) {
    return { ok: false, error: `${rowPrefix}phone must contain at least 10 digits.` };
  }

  return {
    ok: true,
    data: {
      staffId,
      name,
      email,
      password,
      department,
      designation,
      specialty,
      phone,
      office,
      status,
      role: 'staff', // Always forced server-side; never trust client-provided role
    },
  };
}

function stripSensitive(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.password;
  delete obj.__v;
  return obj;
}

// --- Pre-created Staff Management CRUD (Admin only) ---
export async function createStaff(req, res, next) {
  try {
    const checked = validateStaffInput(req.body || {});
    if (!checked.ok) {
      return res.status(400).json({ success: false, message: checked.error });
    }
    const { staffId, email } = checked.data;

    const existing = await Staff.findOne({ $or: [{ staffId }, { email }] });
    if (existing) {
      const field = existing.staffId === staffId ? 'employee/staff ID' : 'email address';
      return res.status(409).json({
        success: false,
        message: `A staff account with this ${field} already exists.`,
      });
    }

    const staff = await Staff.create(checked.data);
    return res.status(201).json({ success: true, staff: stripSensitive(staff) });
  } catch (err) {
    return next(err);
  }
}

// Bulk import 50+ staff accounts at once (Admin only)
// Explicitly hashes every password with bcryptjs before calling insertMany.
export async function bulkCreateStaff(req, res, next) {
  try {
    const rows = Array.isArray(req.body) ? req.body : req.body?.staff;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide a non-empty array of staff accounts (either raw JSON array or { staff: [...] }).',
      });
    }
    if (rows.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 500 staff accounts can be imported per request.',
      });
    }

    const validRows = [];
    const errors = [];
    const skipped = [];
    const seenIds = new Set();
    const seenEmails = new Set();

    rows.forEach((raw, idx) => {
      const checked = validateStaffInput(raw, idx);
      if (!checked.ok) {
        errors.push({ index: idx, message: checked.error });
        return;
      }
      const { staffId, email } = checked.data;
      if (seenIds.has(staffId) || seenEmails.has(email)) {
        skipped.push({ index: idx, staffId, email, reason: 'Duplicate inside import batch.' });
        return;
      }
      seenIds.add(staffId);
      seenEmails.add(email);
      validRows.push({ index: idx, data: checked.data });
    });

    // Check duplicates already stored in MongoDB `staff` collection in one query
    const existingStaff = validRows.length
      ? await Staff.find({
          $or: [
            { staffId: { $in: validRows.map((r) => r.data.staffId) } },
            { email: { $in: validRows.map((r) => r.data.email) } },
          ],
        })
          .select('staffId email')
          .lean()
      : [];

    const existingIds = new Set(existingStaff.map((s) => s.staffId));
    const existingEmails = new Set(existingStaff.map((s) => s.email));

    const toInsert = [];
    for (const item of validRows) {
      if (existingIds.has(item.data.staffId) || existingEmails.has(item.data.email)) {
        skipped.push({
          index: item.index,
          staffId: item.data.staffId,
          email: item.data.email,
          reason: existingIds.has(item.data.staffId)
            ? 'Employee/staff ID already exists in database.'
            : 'Email address already exists in database.',
        });
        continue;
      }
      // insertMany bypasses pre('save'), so hash every password explicitly with bcryptjs
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(item.data.password, salt);
      toInsert.push({ ...item.data, password: hashedPassword });
    }

    const insertedDocs = toInsert.length
      ? await Staff.insertMany(toInsert, { ordered: false })
      : [];

    const statusCode = insertedDocs.length > 0 ? 201 : 400;
    return res.status(statusCode).json({
      success: insertedDocs.length > 0,
      message: `Bulk import finished: ${insertedDocs.length} created, ${skipped.length} skipped, ${errors.length} failed.`,
      totalReceived: rows.length,
      insertedCount: insertedDocs.length,
      skippedCount: skipped.length,
      failedCount: errors.length,
      created: insertedDocs.map(stripSensitive),
      skipped,
      errors,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateStaff(req, res, next) {
  try {
    const staffId = String(req.params.staffId || '').trim().toUpperCase();
    const staff = await Staff.findOne({ staffId }).select('-password -__v');
    if (!staff) return res.status(404).json({ success: false, message: 'Staff account not found.' });

    const allowed = ['name', 'department', 'designation', 'specialty', 'office', 'status'];
    for (const field of allowed) {
      if (req.body?.[field] !== undefined) staff[field] = req.body[field];
    }
    if (req.body?.phone !== undefined) {
      const digits = String(req.body.phone || '').replace(/\D/g, '');
      const cleanPhone =
        digits.length > 10 && digits.startsWith('91') ? digits.slice(2, 12) : digits;
      if (cleanPhone && !/^[6-9]\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must start with 9, 8, 7, or 6 and be exactly 10 digits.',
        });
      }
      staff.phone = cleanPhone;
    }
    await staff.save();
    return res.status(200).json({ success: true, staff });
  } catch (err) {
    return next(err);
  }
}

export async function deleteStaff(req, res, next) {
  try {
    const staffId = String(req.params.staffId || '').trim().toUpperCase();
    const deleted = await Staff.findOneAndDelete({ staffId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Staff account not found.' });
    return res.status(200).json({ success: true, message: `Staff ${staffId} deleted.` });
  } catch (err) {
    return next(err);
  }
}

// --- Student Management CRUD (Admin only; never linked to complaints) ---
function validateStudentInput(raw) {
  const studentId = String(raw?.studentId || raw?.registrationId || '').trim().toUpperCase();
  const name = String(raw?.name || raw?.fullName || '').trim();
  const email = String(raw?.email || '').trim().toLowerCase();
  const password = String(raw?.password || '');
  const phoneDigits = String(raw?.phone || raw?.contactNumber || '').replace(/\D/g, '').slice(-10);
  const department = String(raw?.department || '').trim();
  const course = String(raw?.course || '').trim();
  const year = String(raw?.year || '').trim();
  const hostel = String(raw?.hostel || '').trim();
  const status = String(raw?.status || 'Active').trim();

  if (!studentId || !name || !email || !password || !phoneDigits) {
    return {
      ok: false,
      error: 'studentId, name, email, password, and phone are required.',
    };
  }
  if (!/^[A-Z0-9-]{4,24}$/.test(studentId)) {
    return { ok: false, error: 'Invalid studentId format (use 4-24 letters, digits, or hyphens).' };
  }
  if (name.length < 3 || !/^[A-Za-z\s]+$/.test(name)) {
    return { ok: false, error: 'Name must contain alphabets only (minimum 3 letters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
    return { ok: false, error: 'Phone number must start with 9, 8, 7, or 6 and be 10 digits.' };
  }
  if (!['Active', 'Inactive'].includes(status)) {
    return { ok: false, error: 'status must be Active or Inactive.' };
  }

  return {
    ok: true,
    data: {
      studentId,
      name,
      email,
      password,
      phone: phoneDigits,
      department,
      course,
      year,
      hostel,
      status,
      role: 'student', // Always forced server-side
    },
  };
}

export async function listStudents(_req, res, next) {
  try {
    const students = await Student.find().select('-password -__v').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: students.length, students });
  } catch (err) {
    return next(err);
  }
}

// Create student account (Admin only) — uses Student.create() so bcrypt pre('save') runs
export async function createStudent(req, res, next) {
  try {
    const checked = validateStudentInput(req.body || {});
    if (!checked.ok) {
      return res.status(400).json({ success: false, message: checked.error });
    }
    const { studentId, email } = checked.data;

    const existing = await Student.findOne({ $or: [{ studentId }, { email }] });
    if (existing) {
      const field = existing.studentId === studentId ? 'Registration ID' : 'email address';
      return res.status(409).json({
        success: false,
        message: `A student account with this ${field} already exists.`,
      });
    }

    const student = await Student.create(checked.data);
    return res.status(201).json({ success: true, student: stripSensitive(student) });
  } catch (err) {
    return next(err);
  }
}

export async function updateStudent(req, res, next) {
  try {
    const studentId = String(req.params.studentId || '').trim().toUpperCase();
    const student = await Student.findOne({ studentId }).select('-password -__v');
    if (!student) return res.status(404).json({ success: false, message: 'Student account not found.' });

    const allowed = ['name', 'department', 'course', 'year', 'hostel', 'status'];
    for (const field of allowed) {
      if (req.body?.[field] !== undefined) student[field] = req.body[field];
    }
    if (req.body?.phone !== undefined) {
      const digits = String(req.body.phone || '').replace(/\D/g, '');
      const cleanPhone =
        digits.length > 10 && digits.startsWith('91') ? digits.slice(2, 12) : digits;
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must start with 9, 8, 7, or 6 and be exactly 10 digits.',
        });
      }
      student.phone = cleanPhone;
    }

    // Optional password set/reset (re-hashed automatically by Student pre('save') middleware)
    if (req.body?.password !== undefined && req.body.password !== '') {
      const nextPassword = String(req.body.password);
      if (nextPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters.',
        });
      }
      student.password = nextPassword;
    }

    await student.save();
    return res.status(200).json({ success: true, student: stripSensitive(student) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const studentId = String(req.params.studentId || '').trim().toUpperCase();
    const deleted = await Student.findOneAndDelete({ studentId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Student account not found.' });
    return res.status(200).json({ success: true, message: `Student ${studentId} deleted.` });
  } catch (err) {
    return next(err);
  }
}

export async function assignComplaintToStaff(req, res, next) {
  try {
    const { complaintId } = req.params;
    const { staffId, remarks = '' } = req.body;

    if (!staffId) {
      return res.status(400).json({ message: 'staffId is required.' });
    }

    const staff = await Staff.findOne({
      $or: [
        { staffId: String(staffId).trim().toUpperCase() },
        ...(String(staffId).match(/^[0-9a-fA-F]{24}$/) ? [{ _id: staffId }] : []),
      ],
    });
    if (!staff) {
      return res.status(404).json({ message: 'Staff account not found.' });
    }

    const complaint = await findComplaintByCode(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    complaint.assignedStaff = staff._id;
    if (complaint.status === 'Pending') {
      complaint.status = 'Assigned';
    }
    await complaint.save();
    await complaint.populate('assignedStaff', 'staffId name department designation');

    await recordComplaintHistory({
      complaintId: complaint.complaintId,
      sector: complaint.sector,
      status: complaint.status,
      action: 'Assigned to Staff',
      remarks: remarks || `Assigned to ${staff.name} (${staff.staffId}).`,
      actorRole: 'admin',
      actorRef: req.user._id,
      actorLabel: req.user.name,
    });

    return res.json({ complaint: complaint.toAnonymousJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function listStaff(req, res, next) {
  try {
    const staff = await Staff.find().select('-password').sort({ name: 1 });
    return res.json({ staff });
  } catch (err) {
    return next(err);
  }
}

export async function verifyOrReopenComplaint(req, res, next) {
  try {
    const { complaintId } = req.params;
    const { decision, remarks = '' } = req.body;

    if (!['verify', 'reopen'].includes(decision)) {
      return res.status(400).json({ message: 'decision must be "verify" or "reopen".' });
    }

    const complaint = await findComplaintByCode(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const latestProof = complaint.resolutionProofs[complaint.resolutionProofs.length - 1];
    if (latestProof) {
      latestProof.verificationStatus = decision === 'verify' ? 'Verified' : 'Rejected';
      latestProof.verifiedByAdmin = req.user._id;
      latestProof.verifiedAt = new Date();
      latestProof.verificationRemarks = remarks.trim();
    }

    complaint.status = decision === 'verify' ? 'Resolved' : 'In Progress';
    if (decision === 'verify' && !complaint.resolvedAt) {
      complaint.resolvedAt = new Date();
    }
    await complaint.save();

    await recordComplaintHistory({
      complaintId: complaint.complaintId,
      sector: complaint.sector,
      status: complaint.status,
      action: decision === 'verify' ? 'Resolution Verified & Closed' : 'Reopened by Admin',
      remarks:
        remarks.trim() ||
        (decision === 'verify'
          ? 'Resolution proof verified and complaint closed.'
          : 'Reopened by Admin for further action.'),
      actorRole: 'admin',
      actorRef: req.user._id,
      actorLabel: req.user.name,
    });

    return res.json({ complaint: complaint.toAnonymousJSON() });
  } catch (err) {
    return next(err);
  }
}

// Module 7: Stream anonymous complaints as CSV using Readable -> Transform -> pipe(res)
export async function exportComplaintsCsv(req, res, next) {
  try {
    const [academic, nonAcademic] = await Promise.all([
      AcademicComplaint.find().populate('assignedStaff', 'staffId name').sort({ createdAt: -1 }),
      NonAcademicComplaint.find().populate('assignedStaff', 'staffId name').sort({ createdAt: -1 }),
    ]);

    const rows = [...academic, ...nonAcademic]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((doc) => doc.toAnonymousJSON());

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="unidesk-complaints.csv"');
    res.write('ComplaintID,Sector,Category,Title,Department,Priority,Status,TimeLimit,DueDate,Overdue,AssignedStaff\n');

    const sourceStream = Readable.from(rows);
    const csvTransform = new Transform({
      objectMode: true,
      transform(c, _encoding, callback) {
        const line = [
          c.complaintId,
          c.sector,
          c.category,
          c.title,
          c.department,
          c.priority,
          c.status,
          c.timeLimit,
          c.dueDate ? new Date(c.dueDate).toISOString() : '',
          c.isOverdue ? 'Yes' : 'No',
          c.assignedStaff ? `${c.assignedStaff.name} (${c.assignedStaff.staffId})` : 'Unassigned',
        ]
          .map(escapeCsv)
          .join(',');
        callback(null, `${line}\n`);
      },
    });

    const handleStreamError = (err) => {
      console.error(`[UniDesk Stream] CSV export error: ${err.message}`);
      if (!res.headersSent) {
        return res.status(500).json({ success: false, message: 'Failed to export CSV.' });
      }
      return res.destroy(err);
    };

    sourceStream.on('error', handleStreamError);
    csvTransform.on('error', handleStreamError);

    return sourceStream.pipe(csvTransform).pipe(res);
  } catch (err) {
    return next(err);
  }
}
