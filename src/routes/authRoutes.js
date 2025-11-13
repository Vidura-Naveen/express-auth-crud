const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// public
router.post('/register', authController.register); // consider protecting in prod
router.post('/login', authController.login);

module.exports = router;
