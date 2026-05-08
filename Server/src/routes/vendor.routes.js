const router = require('express').Router();
const { getVendors, createVendor, updateVendor, deleteVendor } = require('../controllers/vendor.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');

router.use(protect, tenantMiddleware);

router.get('/',    getVendors);
router.post('/',   createVendor);
router.put('/:id', updateVendor);
router.delete('/:id', deleteVendor);

module.exports = router;
