const router = require('express').Router();
const { getClientDashboard } = require('../controllers/dashboard.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');

router.use(protect, tenantMiddleware);
router.get('/', getClientDashboard);

module.exports = router;
