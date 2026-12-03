const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validateBody } = require('../middleware/validateRequest');
const { updateRoleSchema } = require('../validators/adminSchemas');
const {
  listUsers,
  updateUserRole,
  listingsAdmin,
  analytics,
  deleteUser,
  deleteListing
} = require('../controllers/adminController');

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get('/users', listUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/role', validateBody(updateRoleSchema), updateUserRole);
router.get('/listings', listingsAdmin);
router.delete('/listings/:id', deleteListing);
router.get('/analytics', analytics);

module.exports = router;
