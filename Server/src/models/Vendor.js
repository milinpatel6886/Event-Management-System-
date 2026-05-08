const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Decorator', 'Caterer', 'Photographer', 'DJ', 'Sound Provider', 'Venue', 'Transport', 'Security', 'Other'],
    required: true
  },
  email: { type: String, lowercase: true },
  phone: { type: String },
  address: { type: String },
  website: { type: String },
  notes: { type: String },
  rating: { type: Number, min: 1, max: 5 },
  priceRange: { type: String, enum: ['Budget', 'Standard', 'Premium'] },
  isVerified: { type: Boolean, default: false },
  tags: [{ type: String }],
}, { timestamps: true });

vendorSchema.index({ companyId: 1, category: 1 });

module.exports = mongoose.model('Vendor', vendorSchema);
