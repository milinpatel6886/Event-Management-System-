const router = require('express').Router();
const { getUsers, getUser, inviteUser, updateUser, toggleUserStatus, updateProfile } = require('../controllers/user.controller');
const { protect }          = require('../middlewares/auth.middleware');
const { tenantMiddleware } = require('../middlewares/tenant.middleware');
const { authorize }        = require('../middlewares/role.middleware');
const { checkQuota }       = require('../middlewares/quota.middleware');

router.use(protect, tenantMiddleware);

router.get('/',    getUsers);
router.get('/me',  (req, res) => res.json({ success: true, data: req.user }));
router.get('/:id', getUser);
router.post('/', authorize('COMPANY_OWNER', 'EVENT_MANAGER'), checkQuota('users'), inviteUser);
router.put('/profile', updateProfile);
router.put('/:id',    authorize('COMPANY_OWNER'), updateUser);
router.patch('/:id/toggle', authorize('COMPANY_OWNER'), toggleUserStatus);

module.exports = router;
