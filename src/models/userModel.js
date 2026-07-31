const db = require('../../config/database');

const UserModel = {
    async findByEmailAndTenant(email, tenantId) {
        let query = `
            SELECT u.*, r.name as role_name, b.name as branch_name, t.name as tenant_name, t.status as tenant_status
            FROM users u
            JOIN tenants t ON t.tenant_id = u.tenant_id
            LEFT JOIN roles r ON r.role_id = u.role_id
            LEFT JOIN branches b ON b.branch_id = u.branch_id
            WHERE u.email = ?
        `;
        const params = [email];

        if (tenantId) {
            query += ' AND u.tenant_id = ?';
            params.push(tenantId);
        }

        const [rows] = await db.query(query, params);
        return rows[0] || null;
    },

    async findById(userId) {
        const [rows] = await db.query(
            `SELECT u.user_id, u.tenant_id, u.branch_id, u.role_id, u.full_name, u.email, u.status,
                    r.name as role_name, b.name as branch_name, t.name as tenant_name
             FROM users u
             JOIN tenants t ON t.tenant_id = u.tenant_id
             LEFT JOIN roles r ON r.role_id = u.role_id
             LEFT JOIN branches b ON b.branch_id = u.branch_id
             WHERE u.user_id = ?`,
            [userId]
        );
        return rows[0] || null;
    }
};

module.exports = UserModel;
