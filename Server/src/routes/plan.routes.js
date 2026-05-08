const router = require('express').Router();
const { getPlans, getAllPlans, createPlan, updatePlan, deletePlan } = require('../controllers/plan.controller');
const { protect }   = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.get('/', getPlans);                                         // public - for pricing page
router.get('/all', protect, authorize('SUPER_ADMIN'), getAllPlans); // admin - see inactive too
router.post('/',    protect, authorize('SUPER_ADMIN'), createPlan);
router.put('/:id',  protect, authorize('SUPER_ADMIN'), updatePlan);
router.delete('/:id', protect, authorize('SUPER_ADMIN'), deletePlan);

module.exports = router;
