const router = require('express').Router();
const { getLeads, getLead, createLead, updateLead, deleteLead, convertLeadToClient } = require('../controllers/lead.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');

router.use(protect, tenantMiddleware);

router.get('/',    getLeads);
router.get('/:id', getLead);
router.post('/',   createLead);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);
router.post('/:id/convert', convertLeadToClient);

module.exports = router;
