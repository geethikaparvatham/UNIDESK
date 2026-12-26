import mongoose from 'mongoose';

// Exact syllabus / UniDesk Non-Academic categories (6 listed categories; no extra added)
export const NON_ACADEMIC_CATEGORIES = [
  'Hostel',
  'Transport',
  'Library',
  'Canteen',
  'Infrastructure',
  'Sanitation & Campus Facilities',
];

// Shared exact complaint statuses (5 statuses)
export const COMPLAINT_STATUSES = [
  'Pending',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

// Allowed time limits mapped to hours
export const TIME_LIMIT_HOURS = {
  'Within 24 Hours': 24,
  'Within 3 Days': 72,
  'Within 7 Days': 168,
  'Within 15 Days': 360,
};

const attachmentSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'application/octet-stream' },
  },
  { _id: false }
);

const resolutionProofSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'application/octet-stream' },
    remarks: { type: String, default: '', trim: true },
    actionTaken: { type: String, default: '', trim: true },
    resolutionDate: { type: String, default: '' },
    // Reference to Staff collection (equivalent to a foreign key)
    uploadedByStaff: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
    uploadedAt: { type: Date, default: Date.now },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending',
    },
    verifiedByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    verifiedAt: { type: Date, default: null },
    verificationRemarks: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const nonAcademicComplaintSchema = new mongoose.Schema(
  {
    // Unique primary identifier (e.g., UDK-NONACAD-2026-1001)
    complaintId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    sector: {
      type: String,
      default: 'Non-Academic',
      enum: ['Non-Academic'],
      immutable: true,
    },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: NON_ACADEMIC_CATEGORIES,
      trim: true,
    },
    department: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: 'Pending',
    },
    // Time-limit and automatic overdue tracking
    submissionDate: {
      type: Date,
      default: Date.now,
    },
    timeLimit: {
      type: String,
      enum: Object.keys(TIME_LIMIT_HOURS),
      required: true,
      default: 'Within 7 Days',
    },
    dueDate: {
      type: Date,
      required: true,
    },
    isOverdue: {
      type: Boolean,
      default: false,
    },
    // Private submitter reference — NEVER exposed to Admin or Staff APIs
    submittedBy: {
      userId: { type: mongoose.Schema.Types.ObjectId, required: true, select: false },
      role: { type: String, enum: ['student', 'staff'], required: true, select: false },
    },
    // Assigned staff reference (joined with Staff collection via .populate())
    assignedStaff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      default: null,
    },
    attachment: {
      type: attachmentSchema,
      default: null,
    },
    resolutionProofs: {
      type: [resolutionProofSchema],
      default: [],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'non_academic_complaints',
    timestamps: true,
  }
);

// Automatically calculate dueDate and overdue status before validation/save
nonAcademicComplaintSchema.pre('validate', function computeDueDate(next) {
  if (!this.submissionDate) {
    this.submissionDate = new Date();
  }
  const hours = TIME_LIMIT_HOURS[this.timeLimit] || 168;
  if (!this.dueDate || this.isModified('timeLimit') || this.isModified('submissionDate')) {
    this.dueDate = new Date(this.submissionDate.getTime() + hours * 60 * 60 * 1000);
  }
  const isClosed = this.status === 'Resolved' || this.status === 'Rejected';
  this.isOverdue = !isClosed && new Date() > this.dueDate;
  return next();
});

nonAcademicComplaintSchema.index({ 'submittedBy.userId': 1, 'submittedBy.role': 1 });
nonAcademicComplaintSchema.index({ assignedStaff: 1, status: 1 });
nonAcademicComplaintSchema.index({ category: 1, status: 1 });
nonAcademicComplaintSchema.index({ dueDate: 1 });

// Always strip private submitter reference and return fresh overdue status
nonAcademicComplaintSchema.methods.toAnonymousJSON = function toAnonymousJSON() {
  const obj = this.toObject({ virtuals: false });
  delete obj.submittedBy;
  const isClosed = obj.status === 'Resolved' || obj.status === 'Rejected';
  obj.isOverdue = !isClosed && obj.dueDate ? new Date() > new Date(obj.dueDate) : false;
  return obj;
};

export default mongoose.model('NonAcademicComplaint', nonAcademicComplaintSchema);
