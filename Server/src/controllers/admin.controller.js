const Company      = require('../models/Company');
const User         = require('../models/User');
const Subscription = require('../models/Subscription');
const Event        = require('../models/Event');
const { sendResponse, sendError } = require('../utils/response');

const getDashboard = async (req, res) => {
  try {
    const [totalCompanies, activeSubscriptions, totalUsers, totalEvents, revenueAgg, growthAgg] = await Promise.all([
      Company.countDocuments(),
      Subscription.countDocuments({ status: 'active' }),
      User.countDocuments({ role: { $ne: 'SUPER_ADMIN' } }),
      Event.countDocuments(),
      Subscription.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Company.aggregate([
        { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.y': -1, '_id.m': -1 } },
        { $limit: 6 },
      ]),
    ]);

    sendResponse(res, 200, true, 'Admin dashboard', {
      totalCompanies,
      activeSubscriptions,
      totalUsers,
      totalEvents,
      monthlyRevenue: revenueAgg[0]?.total || 0,
      monthlyGrowth: growthAgg.reverse().map(d => ({
        name: `${d._id.m}/${d._id.y}`, companies: d.count,
      })),
    });
  } catch (err) { sendError(res, 500, err.message); }
};

const getCompanies = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const total = await Company.countDocuments(filter);
    const companies = await Company.find(filter)
      .populate('planId', 'name price')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit)).lean();

    // attach user count per company
    const ids = companies.map(c => c._id);
    const userCounts = await User.aggregate([
      { $match: { companyId: { $in: ids } } },
      { $group: { _id: '$companyId', count: { $sum: 1 } } },
    ]);
    const ucMap = {};
    userCounts.forEach(u => { ucMap[String(u._id)] = u.count; });
    const data = companies.map(c => ({ ...c, userCount: ucMap[String(c._id)] || 0 }));

    sendResponse(res, 200, true, 'Companies fetched', data, { total, page: Number(page), limit: Number(limit) });
  } catch (err) { sendError(res, 500, err.message); }
};

const updateCompanyStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended', 'pending'].includes(status)) {
      return sendError(res, 400, 'Invalid status');
    }
    const company = await Company.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!company) return sendError(res, 404, 'Company not found');
    sendResponse(res, 200, true, `Company ${status}`, company);
  } catch (err) { sendError(res, 500, err.message); }
};

const getRevenueAnalytics = async (req, res) => {
  try {
    const monthly = await Subscription.aggregate([
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, revenue: { $sum: '$amount' }, subs: { $sum: 1 } } },
      { $sort: { '_id.y': -1, '_id.m': -1 } },
      { $limit: 12 },
    ]);
    sendResponse(res, 200, true, 'Revenue analytics', {
      monthly: monthly.reverse().map(d => ({ name: `${d._id.m}/${d._id.y}`, revenue: d.revenue, subscriptions: d.subs })),
    });
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getDashboard, getCompanies, updateCompanyStatus, getRevenueAnalytics };
