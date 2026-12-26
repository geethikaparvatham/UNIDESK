import AcademicComplaint from '../models/AcademicComplaint.js';
import NonAcademicComplaint from '../models/NonAcademicComplaint.js';

export async function generateComplaintId(sector) {
  const isAcademic = sector === 'Academic';
  const prefix = isAcademic ? 'UDK-ACAD' : 'UDK-NONACAD';
  const year = new Date().getFullYear();
  const Model = isAcademic ? AcademicComplaint : NonAcademicComplaint;

  const latest = await Model.findOne({ complaintId: new RegExp(`^${prefix}-${year}-`) })
    .sort({ complaintId: -1 })
    .select('complaintId')
    .lean();

  let seq = 1001;
  if (latest?.complaintId) {
    const parts = latest.complaintId.split('-');
    const lastNum = Number.parseInt(parts[parts.length - 1], 10);
    if (Number.isFinite(lastNum) && lastNum >= seq) {
      seq = lastNum + 1;
    }
  }

  return `${prefix}-${year}-${seq}`;
}
