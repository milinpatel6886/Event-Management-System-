const User         = require('../models/User');
const Company      = require('../models/Company');
const Plan         = require('../models/Plan');
const Subscription = require('../models/Subscription');
const { generateToken }      = require('../utils/jwt');
const { sendResponse, sendError } = require('../utils/response');

// ── POST /api/auth/register ─────────────────────────────────────
const register = async (req, res) => {
  try {
    const { companyName, name, email, password, phone } = req.body;

    if (!companyName || !name || !email || !password) {
      return sendError(res, 400, 'companyName, name, email and password are required');
    }
    if (password.length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters');
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return sendError(res, 400, 'Email already registered');

    const starterPlan = await Plan.findOne({ name: 'Starter' });

    const company = await Company.create({
      name: companyName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone || '',
      status: 'active',
      planId: starterPlan?._id || null,
    });

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'COMPANY_OWNER',
      companyId: company._id,
      isActive: true,
    });

    if (starterPlan) {
      await Subscription.create({
        companyId: company._id,
        planId: starterPlan._id,
        status: 'trial',
        startDate: new Date(),
        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        amount: 0,
      });
    }

    const token = generateToken(user._id);

    return sendResponse(res, 201, true, 'Registration successful', {
      token,
      user: {
        _id:      user._id,
        name:     user.name,
        email:    user.email,
        role:     user.role,
        companyId: company._id,
        company:  { _id: company._id, name: company.name },
      },
    });
  } catch (err) {
    console.error('Register error:', err.message);
    return sendError(res, 500, err.message);
  }
};

// ── POST /api/auth/login ────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required');
    }

    // explicitly select password (it is select:false in schema)
    const user = await User
      .findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .populate('companyId', 'name status');

    if (!user) {
      return sendError(res, 401, 'Invalid email or password');
    }

    const passwordMatch = await user.matchPassword(password);
    if (!passwordMatch) {
      return sendError(res, 401, 'Invalid email or password');
    }

    if (!user.isActive) {
      return sendError(res, 401, 'Your account has been deactivated. Contact support.');
    }

    if (user.role !== 'SUPER_ADMIN' && user.companyId?.status === 'suspended') {
      return sendError(res, 403, 'Your company account is suspended. Contact support.');
    }

    // Update lastLogin without triggering pre-save password rehash
    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    const token = generateToken(user._id);

    return sendResponse(res, 200, true, 'Login successful', {
      token,
      user: {
        _id:      user._id,
        name:     user.name,
        email:    user.email,
        role:     user.role,
        avatar:   user.avatar || null,
        phone:    user.phone  || null,
        companyId: user.companyId?._id || null,
        company:  user.companyId
          ? { _id: user.companyId._id, name: user.companyId.name }
          : null,
      },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return sendError(res, 500, err.message);
  }
};

// ── GET /api/auth/me ────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('companyId', 'name status planId');
    if (!user) return sendError(res, 404, 'User not found');
    return sendResponse(res, 200, true, 'User fetched', user);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

module.exports = { register, login, getMe };
