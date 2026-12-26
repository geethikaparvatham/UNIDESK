import fsPromises from 'node:fs/promises';
import AcademicComplaint, { COMPLAINT_STATUSES } from '../models/AcademicComplaint.js';
import NonAcademicComplaint from '../models/NonAcademicComplaint.js';
import { recordComplaintHistory } from './complaintHistoryController.js';
import { validateUploadedFile, removeFileSafely } from '../routes/staffRoutes.js';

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

export async function getStaffProfile(req, res) {
  return res.json({ staff: req.user });
}

// Unassigned complaints go to all staff portals; specifically addressed complaints go only to that staff member.
// Submitter identity is strictly omitted.
export async function getAssignedComplaints(req, res, next) {
  try {
    const filter = {
      $or: [
        { assignedStaff: null },
        { assignedStaff: { $exists: false } },
        { assignedStaff: req.user._id },
      ],
    };

    const [academic, nonAcademic] = await Promise.all([
      AcademicComplaint.find(filter)
        .populate('assignedStaff', 'staffId name department designation')
        .sort({ createdAt: -1 }),
      NonAcademicComplaint.find(filter)
        .populate('assignedStaff', 'staffId name department designation')
        .sort({ createdAt: -1 }),
    ]);

    const complaints = [...academic, ...nonAcademic]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((doc) => doc.toAnonymousJSON());

    return res.json({ complaints });
  } catch (err) {
    return next(err);
  }
}

// Complaints raised by this staff member themselves.
export async function getStaffOwnComplaints(req, res, next) {
  try {
    const filter = {
      'submittedBy.userId': req.user._id,
      'submittedBy.role': 'staff',
    };

    const [academic, nonAcademic] = await Promise.all([
      AcademicComplaint.find(filter)
        .populate('assignedStaff', 'staffId name department designation')
        .sort({ createdAt: -1 }),
      NonAcademicComplaint.find(filter)
        .populate('assignedStaff', 'staffId name department designation')
        .sort({ createdAt: -1 }),
    ]);

    const complaints = [...academic, ...nonAcademic]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((doc) => doc.toAnonymousJSON());

    return res.json({ complaints });
  } catch (err) {
    return next(err);
  }
}

export async function updateAssignedComplaintStatus(req, res, next) {
  try {
    const { complaintId } = req.params;
    const { status, remarks = '' } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'status is required.' });
    }
    if (status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: 'Complaints cannot be rejected. Please investigate and resolve the complaint.',
      });
    }
    if (!COMPLAINT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${COMPLAINT_STATUSES.join(', ')}.`,
      });
    }

    const complaint = await findComplaintByCode(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }
    if (complaint.assignedStaff && complaint.assignedStaff.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update complaints assigned to you or unassigned complaints.' });
    }
    if (!complaint.assignedStaff) {
      complaint.assignedStaff = req.user._id;
    }

    complaint.status = status;
    if (status === 'Resolved') {
      complaint.resolvedAt = new Date();
    }
    await complaint.save();

    await recordComplaintHistory({
      complaintId: complaint.complaintId,
      sector: complaint.sector,
      status: complaint.status,
      action: 'Status Updated',
      remarks: remarks || `Status updated to ${complaint.status}.`,
      actorRole: 'staff',
      actorRef: req.user._id,
      actorLabel: req.user.name,
    });

    return res.json({ complaint: complaint.toAnonymousJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function uploadResolutionProof(req, res, next) {
  try {
    const { complaintId } = req.params;
    const { remarks = '', studentMessage = '', actionTaken = '', resolutionDate = '' } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Resolution proof file is required.' });
    }

    const complaint = await findComplaintByCode(complaintId);
    if (!complaint) {
      await removeFileSafely(req.file.path);
      return res.status(404).json({ message: 'Complaint not found.' });
    }
    if (complaint.assignedStaff && complaint.assignedStaff.toString() !== req.user._id.toString()) {
      await removeFileSafely(req.file.path);
      return res.status(403).json({ message: 'You can only upload proof for complaints assigned to you or unassigned complaints.' });
    }
    if (!complaint.assignedStaff) {
      complaint.assignedStaff = req.user._id;
    }

    // Verify real file signature bytes using Node.js Buffer (prevents renamed fake files)
    const isValidSignature = await validateUploadedFile(req.file.path, req.file.mimetype);
    if (!isValidSignature) {
      await removeFileSafely(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Uploaded file content does not match its declared image or PDF format.',
      });
    }

    // Confirm real file size on disk using async fs/promises stat
    const stats = await fsPromises.stat(req.file.path);
    const fileUrl = `/uploads/resolutions/${req.file.filename}`;
    complaint.resolutionProofs.push({
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileUrl,
      fileSize: stats.size,
      mimeType: req.file.mimetype,
      remarks: remarks.trim(),
      actionTaken: actionTaken.trim(),
      resolutionDate: resolutionDate || new Date().toISOString().slice(0, 10),
      uploadedByStaff: req.user._id,
    });
    complaint.status = 'Resolved';
    complaint.resolvedAt = new Date();
    await complaint.save();

    await recordComplaintHistory({
      complaintId: complaint.complaintId,
      sector: complaint.sector,
      status: complaint.status,
      action: 'Resolution Proof Uploaded',
      remarks: remarks.trim() || 'Resolution proof uploaded for Admin verification.',
      actorRole: 'staff',
      actorRef: req.user._id,
      actorLabel: req.user.name,
      proofUrl: fileUrl,
    });

    // Optional separate formal message sent straight to the submitter's notifications
    if (String(studentMessage || '').trim()) {
      await recordComplaintHistory({
        complaintId: complaint.complaintId,
        sector: complaint.sector,
        status: complaint.status,
        action: 'Official Message',
        remarks: String(studentMessage).trim(),
        actorRole: 'staff',
        actorRef: req.user._id,
        actorLabel: req.user.name,
      });
    }

    return res.status(201).json({ complaint: complaint.toAnonymousJSON() });
  } catch (err) {
    return next(err);
  }
}
