const SaleModel = require('../models/saleModel');

const posController = {
    async checkout(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const branchId = req.user.branch_id || req.body.branchId;
            const userId = req.user.user_id;
            const { items, subtotal, discount, tax, grandTotal } = req.body;

            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ success: false, message: 'Sale items are required.' });
            }

            const result = await SaleModel.createSale({
                tenantId,
                branchId,
                userId,
                items,
                subtotal: subtotal || grandTotal,
                discount,
                tax,
                grandTotal
            });

            res.status(201).json({
                success: true,
                message: 'Transaction completed successfully.',
                data: result
            });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = posController;
