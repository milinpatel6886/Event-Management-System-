const router = require('express').Router();
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent } = require('../controllers/event.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');
const { checkQuota }       = require('../middlewares/quota.middleware');

router.use(protect, tenantMiddleware);

router.get('/',    getEvents);
router.get('/:id', getEvent);
router.post('/',   checkQuota('events'), createEvent);
router.put('/:id', updateEvent);
router.delete('/:id', deleteEvent);

module.exports = router;
