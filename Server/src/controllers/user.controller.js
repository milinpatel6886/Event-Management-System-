const User = require('../models/User');
const { sendResponse, sendError } = require('../utils/response');

const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const filter = { companyId: req.companyId };
    if (role)   filter.role   = role;
    if (search) filter.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit)).lean();
    sendResponse(res, 200, true, 'Team fetched', users, { total, page: Number(page), limit: Number(limit) });
  } catch (err) { sendError(res, 500, err.message); }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, companyId: req.companyId }).select('-password').lean();
    if (!user) return sendError(res, 404, 'User not found');
    sendResponse(res, 200, true, 'User fetched', user);
  } catch (err) { sendError(res, 500, err.message); }
};

const inviteUser = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (!name || !email || !password) return sendError(res, 400, 'name, email and password are required');
    if (password.length < 6) return sendError(res, 400, 'Password must be at least 6 characters');

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return sendError(res, 400, 'Email already in use');

    const user = await User.create({
      name: name.trim(), email: email.toLowerCase().trim(),
      password, role: role || 'STAFF', phone: phone || '',
      companyId: req.companyId, isActive: true,
    });
    sendResponse(res, 201, true, 'Team member added', {
      _id: user._id, name: user.name, email: user.email, role: user.role,
    });
  } catch (err) { sendError(res, 500, err.message); }
};

const updateUser = async (req, res) => {
  try {
    const { password, ...rest } = req.body;   // never update password this way
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId },
      rest, { new: true, runValidators: true }
    ).select('-password');
    if (!user) return sendError(res, 404, 'User not found');
    sendResponse(res, 200, true, 'User updated', user);
  } catch (err) { sendError(res, 500, err.message); }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, companyId: req.companyId });
    if (!user) return sendError(res, 404, 'User not found');
    if (user.role === 'COMPANY_OWNER') return sendError(res, 403, 'Cannot deactivate the company owner');
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    sendResponse(res, 200, true, `User ${user.isActive ? 'activated' : 'deactivated'}`, { _id: user._id, isActive: user.isActive });
  } catch (err) { sendError(res, 500, err.message); }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { name, phone, avatar }, { new: true }
    ).select('-password');
    sendResponse(res, 200, true, 'Profile updated', user);
  } catch (err) { sendError(res, 500, err.message); }
};

module.exports = { getUsers, getUser, inviteUser, updateUser, toggleUserStatus, updateProfile };
