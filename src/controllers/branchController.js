const BranchModel = require('../models/branchModel');

const branchController = {
    async getBranches(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const branches = await BranchModel.getBranchesByTenant(tenantId);
            res.json({ success: true, data: branches });
        } catch (err) {
            next(err);
        }
    },

    async getPendingApprovals(req, res, next) {
        try {
            const pending = await BranchModel.getPendingApprovals();
            res.json({ success: true, data: pending });
        } catch (err) {
            next(err);
        }
    },

    async reviewBranchStatus(req, res, next) {
        try {
            const { branchId } = req.params;
            const { status, rejectionReason } = req.body;
            const superAdminId = req.superAdmin.super_admin_id;

            const success = await BranchModel.updateApprovalStatus(branchId, status, superAdminId, rejectionReason);
            res.json({ success, message: `Branch request ${status}.` });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = branchController;
