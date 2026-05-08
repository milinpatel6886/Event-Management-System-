const Subscription = require('../models/Subscription');
const Event        = require('../models/Event');
const User         = require('../models/User');

const checkQuota = (resource) => async (req, res, next) => {
  try {
    if (req.user.role === 'SUPER_ADMIN') return next();

    const sub = await Subscription.findOne({
      companyId: req.companyId,
      status: { $in: ['active', 'trial'] },
    }).populate('planId');

    if (!sub || !sub.planId) {
      return res.status(403).json({ success: false, message: 'No active subscription. Please subscribe to a plan.' });
    }

    const plan = sub.planId;

    if (resource === 'events' && plan.maxEvents !== -1) {
      const count = await Event.countDocuments({ companyId: req.companyId });
      if (count >= plan.maxEvents) {
        return res.status(403).json({
          success: false,
          message: `Event limit reached (${plan.maxEvents}/${plan.maxEvents}). Upgrade your plan.`,
        });
      }
    }

    if (resource === 'users' && plan.maxUsers !== -1) {
      const count = await User.countDocuments({ companyId: req.companyId });
      if (count >= plan.maxUsers) {
        return res.status(403).json({
          success: false,
          message: `Team member limit reached (${plan.maxUsers}/${plan.maxUsers}). Upgrade your plan.`,
        });
      }
    }

    req.subscription = sub;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: 'Quota check error: ' + err.message });
  }
};

module.exports = { checkQuota };
