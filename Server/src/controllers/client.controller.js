const Client = require('../models/Client');
const { sendResponse, sendError } = require('../utils/response');

const getClients = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const f = { companyId: req.companyId };
    if (search) f.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    const total = await Client.countDocuments(f);
    const data  = await Client.find(f).sort({ name: 1 }).skip((page-1)*limit).limit(Number(limit)).lean();
    sendResponse(res, 200, true, 'Clients fetched', data, { total, page: Number(page), limit: Number(limit) });
  } catch (err) { sendError(res, 500, err.message); }
};

const getClient = async (req, res) => {
  try {
    const c = await Client.findOne({ _id: req.params.id, companyId: req.companyId }).lean();
    if (!c) return sendError(res, 404, 'Client not found');
    sendResponse(res, 200, true, 'Client fetched', c);
  } catch (err) { sendError(res, 500, err.message); }
};

const createClient = async (req, res) => {
  try {
    const c = await Client.create({ ...req.body, companyId: req.companyId });
    sendResponse(res, 201, true, 'Client created', c);
  } catch (err) { sendError(res, 500, err.message); }
};

const updateClient = async (req, res) => {
  try {
    const c = await Client.findOneAndUpdate({ _id: req.params.id, companyId: req.companyId }, req.body, { new: true });
    if (!c) return sendError(res, 404, 'Client not found');
    sendResponse(res, 200, true, 'Client updated', c);
  } catch (err) { sendError(res, 500, err.message); }
};

const deleteClient = async (req, res) => {
  try {
    const c = await Client.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!c) return sendError(res, 404, 'Client not found');
    sendResponse(res, 200, true, 'Client deleted');
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getClients, getClient, createClient, updateClient, deleteClient };
