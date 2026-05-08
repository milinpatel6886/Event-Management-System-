const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String },
  address: { type: String },
  logo: { type: String },
  status: { type: String, enum: ['active', 'suspended', 'pending'], default: 'pending' },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan' },
  stripeCustomerId: { type: String },
  settings: {
    currency: { type: String, default: 'USD' },
    timezone: { type: String, default: 'UTC' },
    dateFormat: { type: String, default: 'MM/DD/YYYY' },
  },
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
