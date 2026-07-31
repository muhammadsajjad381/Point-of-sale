const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const tenantGuard = require('../middlewares/tenantGuard');

const tenantController = require('../controllers/tenantController');
const branchController = require('../controllers/branchController');
const productController = require('../controllers/productController');
const inventoryController = require('../controllers/inventoryController');
const posController = require('../controllers/posController');
const reportController = require('../controllers/reportController');
const approvalController = require('../controllers/approvalController');

// All tenant routes require JWT auth and Tenant context guard
router.use(authMiddleware);
router.use(tenantGuard);

// Tenant Dashboard & Profile
router.get('/dashboard', tenantController.getDashboard);
router.get('/profile', tenantController.getProfile);

// Branches
router.get('/branches', branchController.getBranches);

// Catalog & Products
router.get('/products', productController.getProducts);
router.post('/products', productController.createProduct);

// Stock & Inventory
router.get('/inventory', inventoryController.getStockLevels);
router.get('/inventory/low-stock', inventoryController.getLowStock);

// POS & Cashier Transactions
router.post('/pos/checkout', posController.checkout);

// Reports & Accounting
router.get('/reports/summary', reportController.getSummary);
router.get('/accounting', reportController.getAccounting);

// Approvals
router.get('/approvals', approvalController.getApprovals);
router.put('/approvals/:id', approvalController.processApproval);
router.patch('/approvals/:id', approvalController.processApproval);

module.exports = router;
