const Lead   = require('../models/Lead');
const Client = require('../models/Client');
const { sendResponse, sendError } = require('../utils/response');

const getLeads = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const f = { companyId: req.companyId };
    if (status) f.status = status;
    if (search) f.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    const total = await Lead.countDocuments(f);
    const data  = await Lead.find(f).populate('assignedTo', 'name email').sort({ createdAt: -1 }).skip((page-1)*limit).limit(Number(limit)).lean();
    sendResponse(res, 200, true, 'Leads fetched', data, { total, page: Number(page), limit: Number(limit) });
  } catch (err) { sendError(res, 500, err.message); }
};

const getLead = async (req, res) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, companyId: req.companyId }).populate('assignedTo', 'name email').lean();
    if (!lead) return sendError(res, 404, 'Lead not found');
    sendResponse(res, 200, true, 'Lead fetched', lead);
  } catch (err) { sendError(res, 500, err.message); }
};

const createLead = async (req, res) => {
  try {
    const lead = await Lead.create({ ...req.body, companyId: req.companyId });
    sendResponse(res, 201, true, 'Lead created', lead);
  } catch (err) { sendError(res, 500, err.message); }
};

const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findOneAndUpdate({ _id: req.params.id, companyId: req.companyId }, req.body, { new: true, runValidators: true });
    if (!lead) return sendError(res, 404, 'Lead not found');
    sendResponse(res, 200, true, 'Lead updated', lead);
  } catch (err) { sendError(res, 500, err.message); }
};

const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!lead) return sendError(res, 404, 'Lead not found');
    sendResponse(res, 200, true, 'Lead deleted');
  } catch (err) { sendError(res, 500, err.message); }
};

const convertLeadToClient = async (req, res) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, companyId: req.companyId });
    if (!lead) return sendError(res, 404, 'Lead not found');
    if (lead.convertedToClient) return sendError(res, 400, 'Already converted to client');
    const client = await Client.create({ companyId: req.companyId, name: lead.name, email: lead.email, phone: lead.phone, notes: lead.notes });
    await Lead.findByIdAndUpdate(lead._id, { convertedToClient: true, clientId: client._id, status: 'Won' });
    sendResponse(res, 200, true, 'Lead converted to client', { lead, client });
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getLeads, getLead, createLead, updateLead, deleteLead, convertLeadToClient };
