const router = require('express').Router();
const { getInvoices, createInvoice, updateInvoice, deleteInvoice, downloadInvoicePDF } = require('../controllers/invoice.controller');
const { protect } = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');

router.use(protect, tenantMiddleware);
router.get('/', getInvoices);
router.post('/', createInvoice);
router.put('/:id', updateInvoice);
router.delete('/:id', deleteInvoice);
router.get('/:id/pdf', downloadInvoicePDF);

module.exports = router;
