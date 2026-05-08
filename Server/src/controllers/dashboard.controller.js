const Event   = require('../models/Event');
const Lead    = require('../models/Lead');
const Task    = require('../models/Task');
const Invoice = require('../models/Invoice');
const Client  = require('../models/Client');
const { sendResponse, sendError } = require('../utils/response');

const getClientDashboard = async (req, res) => {
  try {
    const cId = req.companyId;
    const now  = new Date();

    const [upcomingEvents, totalLeads, pendingTasks, completedTasks,
           totalClients, pendingInvoices, revenueAgg, leadStats] = await Promise.all([
      Event.find({ companyId: cId, startDate: { $gte: now }, status: { $ne: 'Cancelled' } })
        .populate('clientId', 'name').sort({ startDate: 1 }).limit(5).lean(),
      Lead.countDocuments({ companyId: cId }),
      Task.countDocuments({ companyId: cId, status: 'Pending' }),
      Task.countDocuments({ companyId: cId, status: 'Completed' }),
      Client.countDocuments({ companyId: cId }),
      Invoice.countDocuments({ companyId: cId, status: 'Pending' }),
      Invoice.aggregate([
        { $match: { companyId: cId, status: 'Paid' } },
        { $group: { _id: { m: { $month: '$createdAt' }, y: { $year: '$createdAt' } }, total: { $sum: '$amount' } } },
        { $sort: { '_id.y': -1, '_id.m': -1 } },
        { $limit: 6 },
      ]),
      Lead.aggregate([
        { $match: { companyId: cId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const totalRevenue = await Invoice.aggregate([
      { $match: { companyId: cId, status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    sendResponse(res, 200, true, 'Dashboard fetched', {
      upcomingEvents,
      stats: {
        totalLeads, pendingTasks, completedTasks,
        totalClients, pendingInvoices,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      revenueData: revenueAgg.reverse().map(d => ({
        name: `${d._id.m}/${d._id.y}`, revenue: d.total,
      })),
      leadStats: leadStats.map(d => ({ name: d._id, count: d.count })),
    });
  } catch (err) {
    sendError(res, 500, err.message);
  }
};

module.exports = { getClientDashboard };
