const express = require('express');
const router = express.Router();
const superAuthController = require('../controllers/superAuth.controller');
const superAdminAuth = require('../middlewares/superAdminAuth.middleware');

const SECRET_ROUTE = process.env.SUPER_ADMIN_ROUTE_SECRET || 'sa-7hq2f9k3';

// Super Admin Secret Login Endpoint
router.post(`/${SECRET_ROUTE}/auth/login`, superAuthController.login);

// Super Admin Me Endpoint
router.get(`/${SECRET_ROUTE}/auth/me`, superAdminAuth, superAuthController.me);

module.exports = router;
