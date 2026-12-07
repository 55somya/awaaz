const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['hostel', 'mess', 'wifi', 'classroom', 'other'],
    },
    hostel: { type: String, trim: true },
    status: {
      type: String,
      enum: ['submitted', 'in_progress', 'resolved'],
      default: 'submitted',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);