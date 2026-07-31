const db = require('../../config/database');

const BranchModel = {
    async getBranchesByTenant(tenantId) {
        const [rows] = await db.query(
            'SELECT * FROM branches WHERE tenant_id = ? ORDER BY branch_id DESC',
            [tenantId]
        );
        return rows;
    },

    async getPendingApprovals() {
        const [rows] = await db.query(
            `SELECT b.*, t.name as store_name, u.full_name as requested_by_name
             FROM branches b
             JOIN tenants t ON t.tenant_id = b.tenant_id
             LEFT JOIN users u ON u.user_id = b.requested_by
             WHERE b.status = 'pending_approval'
             ORDER BY b.created_at DESC`
        );
        return rows;
    },

    async updateApprovalStatus(branchId, status, superAdminId, rejectionReason) {
        const isActive = status === 'approved' ? 1 : 0;
        const [result] = await db.query(
            `UPDATE branches
             SET status = ?, is_active = ?, reviewed_by = ?, reviewed_at = NOW(), rejection_reason = ?
             WHERE branch_id = ?`,
            [status, isActive, superAdminId, rejectionReason || null, branchId]
        );
        return result.affectedRows > 0;
    }
};

module.exports = BranchModel;
