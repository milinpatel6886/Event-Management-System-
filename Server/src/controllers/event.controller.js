const Event = require('../models/Event');
const { sendResponse, sendError } = require('../utils/response');

const getEvents = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const f = { companyId: req.companyId };
    if (status) f.status = status;
    if (search) f.$or = [{ name: { $regex: search, $options: 'i' } }, { location: { $regex: search, $options: 'i' } }];
    const total = await Event.countDocuments(f);
    const data  = await Event.find(f)
      .populate('clientId', 'name email')
      .populate('teamMembers', 'name email avatar')
      .sort({ startDate: -1 }).skip((page-1)*limit).limit(Number(limit)).lean();
    sendResponse(res, 200, true, 'Events fetched', data, { total, page: Number(page), limit: Number(limit) });
  } catch (err) { sendError(res, 500, err.message); }
};

const getEvent = async (req, res) => {
  try {
    const ev = await Event.findOne({ _id: req.params.id, companyId: req.companyId })
      .populate('clientId', 'name email phone').populate('teamMembers', 'name email avatar role').lean();
    if (!ev) return sendError(res, 404, 'Event not found');
    sendResponse(res, 200, true, 'Event fetched', ev);
  } catch (err) { sendError(res, 500, err.message); }
};

const createEvent = async (req, res) => {
  try {
    const ev = await Event.create({ ...req.body, companyId: req.companyId });
    sendResponse(res, 201, true, 'Event created', ev);
  } catch (err) { sendError(res, 500, err.message); }
};

const updateEvent = async (req, res) => {
  try {
    const ev = await Event.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId }, req.body, { new: true, runValidators: true }
    ).populate('clientId', 'name email');
    if (!ev) return sendError(res, 404, 'Event not found');
    sendResponse(res, 200, true, 'Event updated', ev);
  } catch (err) { sendError(res, 500, err.message); }
};

const deleteEvent = async (req, res) => {
  try {
    const ev = await Event.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!ev) return sendError(res, 404, 'Event not found');
    sendResponse(res, 200, true, 'Event deleted');
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getEvents, getEvent, createEvent, updateEvent, deleteEvent };
