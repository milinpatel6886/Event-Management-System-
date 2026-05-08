const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  name: { type: String, required: true, trim: true },
  eventType: { type: String, required: true },
  description: { type: String },
  location: { type: String },
  venue: { type: String },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  budget: { type: Number, default: 0 },
  budgetSpent: { type: Number, default: 0 },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['Planning', 'In Progress', 'Completed', 'Cancelled'], default: 'Planning' },
  timeline: [{
    title: { type: String },
    description: { type: String },
    date: { type: Date },
    completed: { type: Boolean, default: false },
  }],
  documents: [{
    name: { type: String },
    url: { type: String },
    uploadedAt: { type: Date, default: Date.now },
  }],
  notes: { type: String },
  expectedGuests: { type: Number },
  tags: [{ type: String }],
}, { timestamps: true });

eventSchema.index({ companyId: 1, startDate: -1 });

module.exports = mongoose.model('Event', eventSchema);
