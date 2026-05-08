const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true },
  phone: { type: String },
  source: { type: String, enum: ['Website', 'Referral', 'Social Media', 'Cold Call', 'Email', 'Other'], default: 'Other' },
  status: { type: String, enum: ['New', 'Contacted', 'Proposal Sent', 'Won', 'Lost'], default: 'New' },
  eventType: { type: String },
  eventDate: { type: Date },
  budget: { type: Number },
  notes: { type: String },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  followUpDate: { type: Date },
  convertedToClient: { type: Boolean, default: false },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
}, { timestamps: true });

leadSchema.index({ companyId: 1, status: 1 });

module.exports = mongoose.model('Lead', leadSchema);
