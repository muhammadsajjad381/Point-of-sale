const db = require('../../config/database');

const SuperAdminModel = {
    async findByEmail(email) {
        const [rows] = await db.query(
            'SELECT * FROM super_admins WHERE email = ? AND status = "active"',
            [email]
        );
        return rows[0] || null;
    },

    async findById(id) {
        const [rows] = await db.query(
            'SELECT super_admin_id, full_name, email, status, created_at FROM super_admins WHERE super_admin_id = ?',
            [id]
        );
        return rows[0] || null;
    },

    async getDashboardStats() {
        const [[totalStores]] = await db.query('SELECT COUNT(*) as count FROM tenants');
        const [[activeStores]] = await db.query('SELECT COUNT(*) as count FROM tenants WHERE status = "active"');
        const [[blockedStores]] = await db.query('SELECT COUNT(*) as count FROM tenants WHERE status = "blocked"');
        const [[suspendedStores]] = await db.query('SELECT COUNT(*) as count FROM tenants WHERE status = "suspended"');
        const [[totalBranches]] = await db.query('SELECT COUNT(*) as count FROM branches');

        return {
            totalStores: totalStores.count || 0,
            activeStores: activeStores.count || 0,
            blockedStores: blockedStores.count || 0,
            suspendedStores: suspendedStores.count || 0,
            totalBranches: totalBranches.count || 0
        };
    }
};

module.exports = SuperAdminModel;
