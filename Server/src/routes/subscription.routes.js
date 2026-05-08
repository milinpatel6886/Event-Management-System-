const router = require('express').Router();
const { getCurrentSubscription, createCheckoutSession, stripeWebhook } = require('../controllers/subscription.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');

// Stripe webhook needs raw body - must be before json middleware
router.post('/webhook', require('express').raw({ type: 'application/json' }), stripeWebhook);

router.use(protect, tenantMiddleware);

router.get('/current',   getCurrentSubscription);
router.post('/checkout', createCheckoutSession);

module.exports = router;
