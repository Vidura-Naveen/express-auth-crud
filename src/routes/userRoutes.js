const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const userController = require('../controllers/userController');

router.use(protect);

// permission names used in seed below (see scripts/seed.js for names)
router.get('/', authorize(['view_users']), userController.getUsers);
router.get('/:id', authorize(['view_users']), userController.getUser);
router.post('/', authorize(['create_user']), userController.createUser);
router.put('/:id', authorize(['update_user']), userController.updateUser);
router.delete('/:id', authorize(['delete_user']), userController.deleteUser);

router.patch('/assign-role/:userId', protect, authorize(['manage_roles']), userController.assignRole); //not working

module.exports = router;
