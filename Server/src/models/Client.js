const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true },
  phone: { type: String },
  address: { type: String },
  city: { type: String },
  country: { type: String },
  notes: { type: String },
  tags: [{ type: String }],
  totalEvents: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
}, { timestamps: true });

clientSchema.index({ companyId: 1 });

module.exports = mongoose.model('Client', clientSchema);
