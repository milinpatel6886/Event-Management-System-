const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  deadline: { type: Date },
  completedAt: { type: Date },
  notes: { type: String },
}, { timestamps: true });

taskSchema.index({ companyId: 1, assignedTo: 1, status: 1 });

module.exports = mongoose.model('Task', taskSchema);
