const router = require('express').Router();
const { getDashboard, getCompanies, updateCompanyStatus, getRevenueAnalytics } = require('../controllers/admin.controller');
const { protect }   = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.use(protect, authorize('SUPER_ADMIN'));

router.get('/dashboard',            getDashboard);
router.get('/companies',            getCompanies);
router.patch('/companies/:id/status', updateCompanyStatus);
router.get('/revenue',              getRevenueAnalytics);

module.exports = router;
