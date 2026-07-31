const express = require('express');
const router = express.Router();
const superAdminController = require('../controllers/superAdminController');
const branchController = require('../controllers/branchController');
const superAdminAuth = require('../middlewares/superAdminAuth.middleware');

// Protect all super admin endpoints
router.use(superAdminAuth);

// Dashboard stats
router.get('/dashboard', superAdminController.getDashboardStats);

// Stores management
router.get('/stores', superAdminController.getStores);
router.post('/stores', superAdminController.createStore);
router.put('/stores/:id/status', superAdminController.updateStoreStatus);
router.patch('/stores/:id/status', superAdminController.updateStoreStatus);

// Branch approvals
router.get('/branches/pending', branchController.getPendingApprovals);
router.put('/branches/:branchId/status', branchController.reviewBranchStatus);
router.patch('/branches/:branchId/status', branchController.reviewBranchStatus);

// Audit logs
router.get('/audit-logs', superAdminController.getAuditLogs);

// Integrations & API controls
router.get('/integrations', superAdminController.getIntegrations);
router.post('/integrations/api-keys', superAdminController.createApiKey);

module.exports = router;
