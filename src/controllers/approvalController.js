const approvalController = {
    async getApprovals(req, res, next) {
        try {
            res.json({
                success: true,
                data: [
                    { id: 1, type: "Discount Request", detail: "15% off on bulk purchase", owner: "Staff Cashier 1", status: "pending" },
                    { id: 2, type: "Stock Adjustment", detail: "+10 Units Damage Return", owner: "Store Manager", status: "pending" }
                ]
            });
        } catch (err) {
            next(err);
        }
    },

    async processApproval(req, res, next) {
        try {
            const { id } = req.params;
            const { action } = req.body; // 'approve' or 'reject'
            res.json({
                success: true,
                message: `Approval item ${id} was ${action}d successfully.`
            });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = approvalController;
