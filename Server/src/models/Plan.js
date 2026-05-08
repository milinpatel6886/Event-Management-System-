const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  billingCycle: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
  maxEvents: { type: Number, default: 5 },
  maxUsers: { type: Number, default: 3 },
  storageLimit: { type: Number, default: 1024 }, // MB
  features: [{ type: String }],
  stripePriceId: { type: String },
  isActive: { type: Boolean, default: true },
  isPopular: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
