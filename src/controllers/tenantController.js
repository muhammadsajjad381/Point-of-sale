const SaleModel = require('../models/saleModel');
const TenantModel = require('../models/tenantModel');

const tenantController = {
    async getDashboard(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const metrics = await SaleModel.getTenantDashboardMetrics(tenantId);
            res.json({
                success: true,
                data: {
                    totalSales: metrics.totalSales,
                    transactions: metrics.transactionsCount,
                    lowStockItems: metrics.lowStockCount,
                    cashVariance: metrics.cashVariance,
                    salesGraph: [
                        { month: "Jan", sales: 4000 },
                        { month: "Feb", sales: 3000 },
                        { month: "Mar", sales: 5000 },
                        { month: "Apr", sales: 4500 },
                        { month: "May", sales: 6000 }
                    ]
                }
            });
        } catch (err) {
            next(err);
        }
    },

    async getProfile(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const tenant = await TenantModel.getById(tenantId);
            res.json({ success: true, data: tenant });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = tenantController;
