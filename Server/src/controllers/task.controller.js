const Task = require('../models/Task');
const { sendResponse, sendError } = require('../utils/response');
const { emitToCompany } = require('../services/socket.service');

const getTasks = async (req, res) => {
  try {
    const { status, assignedTo, eventId, priority, page = 1, limit = 50 } = req.query;
    const f = { companyId: req.companyId };
    if (status)     f.status     = status;
    if (assignedTo) f.assignedTo = assignedTo;
    if (eventId)    f.eventId    = eventId;
    if (priority)   f.priority   = priority;
    const total = await Task.countDocuments(f);
    const data  = await Task.find(f)
      .populate('assignedTo', 'name email avatar')
      .populate('eventId', 'name')
      .sort({ deadline: 1, createdAt: -1 }).skip((page-1)*limit).limit(Number(limit)).lean();
    sendResponse(res, 200, true, 'Tasks fetched', data, { total, page: Number(page), limit: Number(limit) });
  } catch (err) { sendError(res, 500, err.message); }
};

const createTask = async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, companyId: req.companyId, assignedBy: req.user._id });
    const populated = await task.populate(['assignedTo', 'eventId']);
    try { emitToCompany(req.companyId.toString(), 'task:created', { message: `New task: ${task.title}`, task: populated }); } catch (_) {}
    sendResponse(res, 201, true, 'Task created', populated);
  } catch (err) { sendError(res, 500, err.message); }
};

const updateTask = async (req, res) => {
  try {
    if (req.body.status === 'Completed') req.body.completedAt = new Date();
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId }, req.body, { new: true, runValidators: true }
    ).populate('assignedTo', 'name email').populate('eventId', 'name');
    if (!task) return sendError(res, 404, 'Task not found');
    try { emitToCompany(req.companyId.toString(), 'task:updated', { task }); } catch (_) {}
    sendResponse(res, 200, true, 'Task updated', task);
  } catch (err) { sendError(res, 500, err.message); }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!task) return sendError(res, 404, 'Task not found');
    sendResponse(res, 200, true, 'Task deleted');
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
