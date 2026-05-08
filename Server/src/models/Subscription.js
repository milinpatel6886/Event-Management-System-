const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  status: { type: String, enum: ['active', 'expired', 'cancelled', 'trial'], default: 'trial' },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  stripeSubscriptionId: { type: String },
  stripePaymentIntentId: { type: String },
  amount: { type: Number },
  currency: { type: String, default: 'usd' },
  cancelAtPeriodEnd: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
