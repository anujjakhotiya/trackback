const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, trim: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

claimSchema.index({ report: 1, claimant: 1 }, { unique: true });

module.exports = mongoose.model('Claim', claimSchema);
