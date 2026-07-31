const StockModel = require('../models/stockModel');

const inventoryController = {
    async getStockLevels(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const branchId = req.query.branchId || req.user.branch_id;
            const stock = await StockModel.getInventoryLevels(tenantId, branchId);
            res.json({ success: true, data: stock });
        } catch (err) {
            next(err);
        }
    },

    async getLowStock(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const lowStock = await StockModel.getLowStockItems(tenantId);
            res.json({ success: true, data: lowStock });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = inventoryController;
