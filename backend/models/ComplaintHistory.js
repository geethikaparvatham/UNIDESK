import mongoose from 'mongoose';

const complaintHistorySchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    sector: {
      type: String,
      enum: ['Academic', 'Non-Academic'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Rejected'],
      required: true,
      trim: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    remarks: {
      type: String,
      default: '',
      trim: true,
    },
    actorRole: {
      type: String,
      enum: ['student', 'staff', 'admin', 'system'],
      required: true,
    },
    // Private reference — NEVER returned in public/admin/staff API payloads
    actorRef: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      select: false,
    },
    // Always masked as "Anonymous Submitter" for complaint submitters
    actorLabel: {
      type: String,
      required: true,
      trim: true,
    },
    proofUrl: {
      type: String,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'complaint_history',
    timestamps: true,
  }
);

complaintHistorySchema.index({ complaintId: 1, timestamp: 1 });

export default mongoose.model('ComplaintHistory', complaintHistorySchema);
