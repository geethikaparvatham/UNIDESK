import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import AcademicComplaint, {
  ACADEMIC_CATEGORIES,
  COMPLAINT_STATUSES,
  TIME_LIMIT_HOURS,
} from '../models/AcademicComplaint.js';
import NonAcademicComplaint, {
  NON_ACADEMIC_CATEGORIES,
} from '../models/NonAcademicComplaint.js';
import Staff from '../models/Staff.js';
import ComplaintHistory from '../models/ComplaintHistory.js';
import { generateComplaintId } from '../utils/generateComplaintId.js';
import { recordComplaintHistory } from './complaintHistoryController.js';
import { validateUploadedFile, removeFileSafely } from '../routes/staffRoutes.js';

const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const ALLOWED_TIME_LIMITS = Object.keys(TIME_LIMIT_HOURS);

function getModelForSector(sector) {
  return sector === 'Academic' ? AcademicComplaint : NonAcademicComplaint;
}

function getAllowedCategories(sector) {
  return sector === 'Academic' ? ACADEMIC_CATEGORIES : NON_ACADEMIC_CATEGORIES;
}

function canStaffAccessComplaint(complaint, staffUserId) {
  if (!complaint.assignedStaff) return true;
  const assignedId = complaint.assignedStaff._id || complaint.assignedStaff;
  return assignedId.toString() === staffUserId.toString();
}

async function findWithPrivateOwner(complaintId) {
  const code = String(complaintId || '').trim().toUpperCase();
  const isAcademic = code.startsWith('UDK-ACAD-');
  const Model = isAcademic ? AcademicComplaint : NonAcademicComplaint;
  let doc = await Model.findOne({ complaintId: code })
    .select('+submittedBy.userId +submittedBy.role')
    .populate('assignedStaff', 'staffId name department designation');
  if (!doc) {
    const Fallback = isAcademic ? NonAcademicComplaint : AcademicComplaint;
    doc = await Fallback.findOne({ complaintId: code })
      .select('+submittedBy.userId +submittedBy.role')
      .populate('assignedStaff', 'staffId name department designation');
  }
  return doc;
}

// Safe read-only faculty directory for complaint routing (no email, phone, or password exposed)
export async function getFacultyDirectory(_req, res, next) {
  try {
    const faculty = await Staff.find({ status: 'Active' })
      .select('staffId name department designation specialty')
      .sort({ name: 1 })
      .lean();
    return res.status(200).json({
      success: true,
      faculty: faculty.map((f) => ({ ...f, id: f.staffId })),
    });
  } catch (err) {
    return next(err);
  }
}

// Raise Academic or Non-Academic complaint — allowed for Student and Staff only (never Admin).
export async function createComplaint(req, res, next) {
  try {
    const title = String(req.body?.title || '').trim();
    // Backend strictly decides destination collection from sector/mainCategory (never client-chosen collection)
    const sector = String(req.body?.sector || req.body?.mainCategory || '').trim();
    const category = String(req.body?.category || '').trim();
    const department = String(req.body?.department || '').trim();
    const description = String(req.body?.description || '').trim();
    const priority = String(req.body?.priority || 'Medium').trim();
    const timeLimit = String(req.body?.timeLimit || 'Within 7 Days').trim();
    const facultyCode = String(req.body?.facultyId || '').trim().toUpperCase();

    // Module 3: Request body validation with clear 400 error responses (clean up any uploaded file on error)
    if (!title || !sector || !category || !department || !description) {
      await removeFileSafely(req.file?.path);
      return res.status(400).json({
        success: false,
        message: 'title, sector, category, department, and description are required.',
      });
    }
    if (title.length < 5) {
      await removeFileSafely(req.file?.path);
      return res.status(400).json({
        success: false,
        message: 'title must be at least 5 characters long.',
      });
    }
    if (description.length < 10) {
      await removeFileSafely(req.file?.path);
      return res.status(400).json({
        success: false,
        message: 'description must be at least 10 characters long.',
      });
    }
    if (!['Academic', 'Non-Academic'].includes(sector)) {
      await removeFileSafely(req.file?.path);
      return res.status(400).json({
        success: false,
        message: 'sector must be "Academic" or "Non-Academic".',
      });
    }
    const allowedCategories = getAllowedCategories(sector);
    if (!allowedCategories.includes(category)) {
      await removeFileSafely(req.file?.path);
      return res.status(400).json({
        success: false,
        message: `Invalid category for ${sector}. Allowed: ${allowedCategories.join(', ')}.`,
      });
    }
    if (!ALLOWED_PRIORITIES.includes(priority)) {
      await removeFileSafely(req.file?.path);
      return res.status(400).json({
        success: false,
        message: `Invalid priority. Allowed: ${ALLOWED_PRIORITIES.join(', ')}.`,
      });
    }
    if (!ALLOWED_TIME_LIMITS.includes(timeLimit)) {
      await removeFileSafely(req.file?.path);
      return res.status(400).json({
        success: false,
        message: `Invalid timeLimit. Allowed: ${ALLOWED_TIME_LIMITS.join(', ')}.`,
      });
    }

    // Module 6: Validate optional supporting document with Buffer signature check
    let attachment = null;
    if (req.file) {
      const validFile = await validateUploadedFile(req.file.path, req.file.mimetype);
      if (!validFile) {
        await removeFileSafely(req.file.path);
        return res.status(400).json({
          success: false,
          message: 'Supporting attachment content does not match its declared image or PDF format.',
        });
      }
      const stats = await fsPromises.stat(req.file.path);
      attachment = {
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileUrl: `/uploads/resolutions/${req.file.filename}`,
        fileSize: stats.size,
        mimeType: req.file.mimetype,
      };
    }

    const Model = getModelForSector(sector);

    // Prevent accidental duplicate submissions by the same user within the last 2 minutes
    const duplicateWindow = new Date(Date.now() - 2 * 60 * 1000);
    const duplicate = await Model.findOne({
      'submittedBy.userId': req.user._id,
      'submittedBy.role': req.userRole,
      title,
      category,
      description,
      submissionDate: { $gte: duplicateWindow },
    })
      .select('complaintId')
      .lean();

    if (duplicate) {
      await removeFileSafely(req.file?.path);
      return res.status(409).json({
        success: false,
        message: 'Duplicate complaint detected. This complaint was already submitted just now.',
        complaintId: duplicate.complaintId,
      });
    }

    // Optional: link valid active faculty/staff member chosen on the Raise Complaint form
    let assignedStaff = null;
    if (facultyCode) {
      const staff = await Staff.findOne({ staffId: facultyCode, status: 'Active' }).select('_id');
      if (!staff) {
        await removeFileSafely(req.file?.path);
        return res.status(400).json({
          success: false,
          message: `Selected faculty/staff "${facultyCode}" was not found or is inactive.`,
        });
      }
      assignedStaff = staff._id;
    }

    const complaintId = await generateComplaintId(sector);
    const submissionDate = new Date();

    const complaint = await Model.create({
      complaintId,
      sector,
      title,
      category,
      department,
      description,
      priority,
      status: assignedStaff ? 'Assigned' : 'Pending',
      submissionDate,
      timeLimit,
      assignedStaff,
      attachment,
      // Stored privately for owner-only tracking; never returned to Admin or Staff.
      submittedBy: {
        userId: req.user._id,
        role: req.userRole,
      },
    });

    if (assignedStaff) {
      await complaint.populate('assignedStaff', 'staffId name department designation');
    }

    await recordComplaintHistory({
      complaintId: complaint.complaintId,
      sector: complaint.sector,
      status: complaint.status,
      action: 'Complaint Submitted',
      remarks: 'Complaint registered anonymously via UniDesk.',
      actorRole: req.userRole,
      actorRef: req.user._id,
      actorLabel: 'Anonymous Submitter',
    });

    return res.status(201).json({
      success: true,
      message: `Complaint submitted successfully to ${sector === 'Academic' ? 'Academic' : 'Non-Academic'} queue.`,
      complaintId: complaint.complaintId,
      complaint: complaint.toAnonymousJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

// Public aggregate counts only (zero complaint details or submitter identity exposed)
export async function getPublicStats(_req, res, next) {
  try {
    const [academic, nonAcademic] = await Promise.all([
      AcademicComplaint.find().select('status').lean(),
      NonAcademicComplaint.find().select('status').lean(),
    ]);
    const all = [...academic, ...nonAcademic];
    const total = all.length;
    const resolved = all.filter((c) => c.status === 'Resolved').length;
    const underReview = all.filter((c) =>
      ['Pending', 'Assigned', 'In Progress'].includes(c.status)
    ).length;

    return res.status(200).json({
      total,
      underReview,
      awaitingVerification: 0,
      resolvedTotal: resolved,
      verifiedClosed: resolved,
      resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
      academic: academic.length,
      nonAcademic: nonAcademic.length,
    });
  } catch (err) {
    return next(err);
  }
}

// Original submitter (student or staff) tracks their own complaints only.
export async function getMyComplaints(req, res, next) {
  try {
    const { status, sector } = req.query;
    if (sector && !['Academic', 'Non-Academic'].includes(sector)) {
      return res.status(400).json({
        success: false,
        message: 'sector query parameter must be "Academic" or "Non-Academic".',
      });
    }
    if (status && !COMPLAINT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status query parameter. Allowed: ${COMPLAINT_STATUSES.join(', ')}.`,
      });
    }

    const filter = {
      'submittedBy.userId': req.user._id,
      'submittedBy.role': req.userRole,
    };
    if (status) filter.status = status;

    const queries = [];
    if (!sector || sector === 'Academic') {
      queries.push(
        AcademicComplaint.find(filter)
          .populate('assignedStaff', 'staffId name department designation')
          .sort({ createdAt: -1 })
      );
    }
    if (!sector || sector === 'Non-Academic') {
      queries.push(
        NonAcademicComplaint.find(filter)
          .populate('assignedStaff', 'staffId name department designation')
          .sort({ createdAt: -1 })
      );
    }

    const results = await Promise.all(queries);
    const complaints = results
      .flat()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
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

// Formal status/resolution notifications sent by Staff or Admin directly to the owner's Complaint IDs
export async function getMyComplaintNotifications(req, res, next) {
  try {
    const ownerFilter = {
      'submittedBy.userId': req.user._id,
      'submittedBy.role': req.userRole,
    };

    const [academic, nonAcademic] = await Promise.all([
      AcademicComplaint.find(ownerFilter).select('complaintId').lean(),
      NonAcademicComplaint.find(ownerFilter).select('complaintId').lean(),
    ]);

    const ids = [...academic, ...nonAcademic].map((c) => c.complaintId);
    if (ids.length === 0) {
      return res.status(200).json({ success: true, notifications: [] });
    }

    // Return formal updates/messages sent by Staff or Admin (actorRef stays excluded by select: false)
    const history = await ComplaintHistory.find({
      complaintId: { $in: ids },
      actorRole: { $in: ['staff', 'admin'] },
    })
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();

    const notifications = history.map((h) => ({
      id: `msg-${String(h._id)}`,
      complaintId: h.complaintId,
      sector: h.sector,
      status: h.status,
      action: h.action,
      type: h.status === 'Resolved' ? 'success' : 'info',
      title:
        h.status === 'Resolved'
          ? `Complaint Resolved · ${h.complaintId}`
          : `${h.action} · ${h.complaintId}`,
      message:
        h.remarks?.trim() ||
        `Your complaint ${h.complaintId} has been updated to "${h.status}".`,
      actorLabel:
        h.actorLabel || (h.actorRole === 'admin' ? 'University Admin' : 'Staff Team'),
      actorRole: h.actorRole,
      proofUrl: h.proofUrl || '',
      createdAt: h.timestamp || h.createdAt,
    }));

    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (err) {
    return next(err);
  }
}

// Staff or Admin sends a separate formal message directly to a Complaint ID (anonymous to solver)
export async function sendFormalMessageToComplaint(req, res, next) {
  try {
    const code = String(req.params.complaintId || '').trim().toUpperCase();
    const message = String(req.body?.message || '').trim();

    if (message.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message of at least 3 characters.',
      });
    }
    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Message must be 1000 characters or fewer.',
      });
    }

    const complaint = await findWithPrivateOwner(code);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    if (req.userRole === 'staff' && !canStaffAccessComplaint(complaint, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'This complaint is assigned to another staff member.',
      });
    }

    const entry = await recordComplaintHistory({
      complaintId: complaint.complaintId,
      sector: complaint.sector,
      status: complaint.status,
      action: 'Official Message',
      remarks: message,
      actorRole: req.userRole,
      actorRef: req.user._id,
      actorLabel: req.user.name,
    });

    return res.status(201).json({
      success: true,
      message: `Formal message sent to ${complaint.complaintId}.`,
      notification: {
        id: `msg-${String(entry._id)}`,
        complaintId: entry.complaintId,
        sector: entry.sector,
        status: entry.status,
        action: entry.action,
        title: `Official Message · ${entry.complaintId}`,
        message: entry.remarks,
        actorLabel: entry.actorLabel,
        actorRole: entry.actorRole,
        createdAt: entry.timestamp,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getComplaintById(req, res, next) {
  try {
    const complaint = await findWithPrivateOwner(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    const isOwner =
      complaint.submittedBy?.userId?.toString() === req.user._id.toString() &&
      complaint.submittedBy?.role === req.userRole;
    const isAuthorizedStaff =
      req.userRole === 'staff' && canStaffAccessComplaint(complaint, req.user._id);
    if (req.userRole === 'admin' || isAuthorizedStaff || isOwner) {
      return res.status(200).json({
        success: true,
        complaint: complaint.toAnonymousJSON(),
      });
    }

    return res.status(403).json({
      success: false,
      message: 'You are not authorized to view this complaint.',
    });
  } catch (err) {
    return next(err);
  }
}

// Module 7: Stream uploaded supporting attachment or proof file using createReadStream -> pipe(res)
export async function streamComplaintFile(req, res, next) {
  try {
    const complaint = await findWithPrivateOwner(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    const isOwner =
      complaint.submittedBy?.userId?.toString() === req.user._id.toString() &&
      complaint.submittedBy?.role === req.userRole;
    const isAuthorizedStaff =
      req.userRole === 'staff' && canStaffAccessComplaint(complaint, req.user._id);
    if (req.userRole !== 'admin' && !isAuthorizedStaff && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this file.',
      });
    }

    const requestedName = path.basename(String(req.params.filename || ''));
    const fileCandidates = [
      ...(complaint.attachment ? [complaint.attachment] : []),
      ...(complaint.resolutionProofs || []),
    ];
    const matched = fileCandidates.find(
      (f) => path.basename(f.filePath || '') === requestedName
    );
    if (!matched || !matched.filePath) {
      return res.status(404).json({ success: false, message: 'Requested file not found on this complaint.' });
    }

    // Confirm file exists asynchronously before opening the read stream
    try {
      const stats = await fsPromises.stat(matched.filePath);
      res.setHeader('Content-Type', matched.mimeType || 'application/octet-stream');
      res.setHeader('Content-Length', stats.size);
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${path.basename(matched.fileName || requestedName).replace(/"/g, '')}"`
      );
    } catch {
      return res.status(404).json({ success: false, message: 'File is missing on disk.' });
    }

    const readStream = fs.createReadStream(matched.filePath);
    readStream.on('error', (err) => {
      console.error(`[UniDesk Stream] Read error for ${requestedName}: ${err.message}`);
      if (!res.headersSent) {
        return res.status(500).json({ success: false, message: 'Failed to stream file.' });
      }
      return res.destroy(err);
    });

    return readStream.pipe(res);
  } catch (err) {
    return next(err);
  }
}
