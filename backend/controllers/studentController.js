import AcademicComplaint from '../models/AcademicComplaint.js';
import NonAcademicComplaint from '../models/NonAcademicComplaint.js';

export async function getStudentProfile(req, res) {
  return res.json({ student: req.user });
}

export async function updateStudentProfile(req, res, next) {
  try {
    const allowed = ['name', 'department', 'course', 'year', 'hostel'];
    for (const field of allowed) {
      if (req.body?.[field] !== undefined) {
        req.user[field] = String(req.body[field]).trim();
      }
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
      req.user.phone = cleanPhone;
    }
    await req.user.save();
    return res.status(200).json({ success: true, student: req.user });
  } catch (err) {
    return next(err);
  }
}

export async function getStudentComplaints(req, res, next) {
  try {
    const filter = {
      'submittedBy.userId': req.user._id,
      'submittedBy.role': 'student',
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
