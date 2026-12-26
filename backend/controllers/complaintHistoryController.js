import ComplaintHistory from '../models/ComplaintHistory.js';
import AcademicComplaint from '../models/AcademicComplaint.js';
import NonAcademicComplaint from '../models/NonAcademicComplaint.js';

export async function recordComplaintHistory({
  complaintId,
  sector,
  status,
  action,
  remarks = '',
  actorRole,
  actorRef = null,
  actorLabel,
  proofUrl = '',
}) {
  return ComplaintHistory.create({
    complaintId: String(complaintId).toUpperCase(),
    sector,
    status,
    action,
    remarks,
    actorRole,
    actorRef,
    // Ensure submitter identity is never stored in the display label.
    actorLabel: actorRole === 'student' ? 'Anonymous Submitter' : actorLabel,
    proofUrl,
    timestamp: new Date(),
  });
}

export async function getComplaintHistory(req, res, next) {
  try {
    const code = String(req.params.complaintId || '').trim().toUpperCase();
    const isAcademic = code.startsWith('UDK-ACAD-');
    const Model = isAcademic ? AcademicComplaint : NonAcademicComplaint;

    let complaint = await Model.findOne({ complaintId: code }).select(
      '+submittedBy.userId +submittedBy.role assignedStaff'
    );
    if (!complaint) {
      const Fallback = isAcademic ? NonAcademicComplaint : AcademicComplaint;
      complaint = await Fallback.findOne({ complaintId: code }).select(
        '+submittedBy.userId +submittedBy.role assignedStaff'
      );
    }

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const isOwner =
      complaint.submittedBy?.userId?.toString() === req.user._id.toString() &&
      complaint.submittedBy?.role === req.userRole;
    const isAuthorizedStaff =
      req.userRole === 'staff' &&
      (!complaint.assignedStaff || complaint.assignedStaff.toString() === req.user._id.toString());
    if (req.userRole !== 'admin' && !isAuthorizedStaff && !isOwner) {
      return res.status(403).json({ message: 'You are not authorized to view this history.' });
    }

    // actorRef is excluded (select: false), preserving submitter anonymity.
    const history = await ComplaintHistory.find({ complaintId: code }).sort({ timestamp: 1 });
    return res.json({ complaintId: code, history });
  } catch (err) {
    return next(err);
  }
}
