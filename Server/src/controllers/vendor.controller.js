const Vendor = require('../models/Vendor');
const { sendResponse, sendError } = require('../utils/response');

const getVendors = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const f = { companyId: req.companyId };
    if (category) f.category = category;
    if (search)   f.name = { $regex: search, $options: 'i' };
    const total = await Vendor.countDocuments(f);
    const data  = await Vendor.find(f).sort({ name: 1 }).skip((page-1)*limit).limit(Number(limit)).lean();
    sendResponse(res, 200, true, 'Vendors fetched', data, { total, page: Number(page), limit: Number(limit) });
  } catch (err) { sendError(res, 500, err.message); }
};

const createVendor = async (req, res) => {
  try {
    const v = await Vendor.create({ ...req.body, companyId: req.companyId });
    sendResponse(res, 201, true, 'Vendor created', v);
  } catch (err) { sendError(res, 500, err.message); }
};

const updateVendor = async (req, res) => {
  try {
    const v = await Vendor.findOneAndUpdate({ _id: req.params.id, companyId: req.companyId }, req.body, { new: true });
    if (!v) return sendError(res, 404, 'Vendor not found');
    sendResponse(res, 200, true, 'Vendor updated', v);
  } catch (err) { sendError(res, 500, err.message); }
};

const deleteVendor = async (req, res) => {
  try {
    const v = await Vendor.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!v) return sendError(res, 404, 'Vendor not found');
    sendResponse(res, 200, true, 'Vendor deleted');
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getVendors, createVendor, updateVendor, deleteVendor };
