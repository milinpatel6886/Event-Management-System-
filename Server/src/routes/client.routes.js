const router = require('express').Router();
const { getClients, getClient, createClient, updateClient, deleteClient } = require('../controllers/client.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');

router.use(protect, tenantMiddleware);

router.get('/',    getClients);
router.get('/:id', getClient);
router.post('/',   createClient);
router.put('/:id', updateClient);
router.delete('/:id', deleteClient);

module.exports = router;
