const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  invoiceNumber: { type: String, required: true, unique: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  items: [{
    description: { type: String, required: true },
    quantity: { type: Number, default: 1 },
    unitPrice: { type: Number, required: true },
    amount: { type: Number, required: true },
  }],
  subtotal: { type: Number, required: true },
  taxRate: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Paid', 'Overdue', 'Cancelled'], default: 'Pending' },
  dueDate: { type: Date, required: true },
  paidAt: { type: Date },
  notes: { type: String },
  paymentMethod: { type: String },
}, { timestamps: true });

invoiceSchema.index({ companyId: 1, status: 1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
