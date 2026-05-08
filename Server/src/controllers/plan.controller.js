const Plan = require('../models/Plan');
const { sendResponse, sendError } = require('../utils/response');

const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ price: 1 }).lean();
    sendResponse(res, 200, true, 'Plans fetched', plans);
  } catch (err) { sendError(res, 500, err.message); }
};

const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ price: 1 }).lean();
    sendResponse(res, 200, true, 'Plans fetched', plans);
  } catch (err) { sendError(res, 500, err.message); }
};

const createPlan = async (req, res) => {
  try {
    const plan = await Plan.create(req.body);
    sendResponse(res, 201, true, 'Plan created', plan);
  } catch (err) { sendError(res, 500, err.message); }
};

const updatePlan = async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!plan) return sendError(res, 404, 'Plan not found');
    sendResponse(res, 200, true, 'Plan updated', plan);
  } catch (err) { sendError(res, 500, err.message); }
};

const deletePlan = async (req, res) => {
  try {
    await Plan.findByIdAndUpdate(req.params.id, { isActive: false });
    sendResponse(res, 200, true, 'Plan deactivated');
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getPlans, getAllPlans, createPlan, updatePlan, deletePlan };
