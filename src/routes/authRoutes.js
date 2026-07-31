const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Tenant & Staff Login
router.post('/login', authController.login);

// Get current user profile
router.get('/me', authMiddleware, authController.me);

module.exports = router;
