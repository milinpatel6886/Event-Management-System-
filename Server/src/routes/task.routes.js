const router = require('express').Router();
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/task.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');

router.use(protect, tenantMiddleware);

router.get('/',    getTasks);
router.post('/',   createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
