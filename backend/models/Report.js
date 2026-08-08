const mongoose = require('mongoose');

const CATEGORIES = [
  'Bag',
  'Phone',
  'Wallet',
  'Electronics',
  'Documents',
  'Keys',
  'Clothing',
  'Jewelry',
  'Other',
];

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['lost', 'found'], required: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    imagePath: { type: String, default: null },
    status: {
      type: String,
      enum: ['pending', 'matched', 'claimed', 'returned', 'unclaimed'],
      default: 'pending',
    },
    matchedWith: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
  },
  { timestamps: true }
);

// Powers keyword search across title, description, category and location.
reportSchema.index({ title: 'text', description: 'text', category: 'text', location: 'text' });

reportSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model('Report', reportSchema);
