const tenantMiddleware = async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated' });
    if (req.user.role === 'SUPER_ADMIN') return next();   // admin bypasses tenant check

    const company = req.user.companyId;
    if (!company) {
      return res.status(403).json({ success: false, message: 'No company associated with this account.' });
    }
    if (company.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Company account suspended. Contact support.' });
    }

    req.companyId = company._id;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: 'Tenant error: ' + err.message });
  }
};

module.exports = { tenantMiddleware };
