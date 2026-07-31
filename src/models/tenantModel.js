const db = require('../../config/database');

const TenantModel = {
    async getAllStores(statusFilter, search) {
        let query = `
            SELECT t.tenant_id as id, t.name, t.description, t.status, t.created_at,
                   u.full_name as owner, u.email as owner_email,
                   COUNT(b.branch_id) as branch_count
            FROM tenants t
            LEFT JOIN users u ON u.tenant_id = t.tenant_id
            LEFT JOIN branches b ON b.tenant_id = t.tenant_id
        `;
        const params = [];
        const conditions = [];

        if (statusFilter && statusFilter !== 'all') {
            conditions.push('t.status = ?');
            params.push(statusFilter);
        }

        if (search) {
            conditions.push('(t.name LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)');
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' GROUP BY t.tenant_id, u.full_name, u.email ORDER BY t.tenant_id DESC';

        const [rows] = await db.query(query, params);
        return rows;
    },

    async getById(tenantId) {
        const [rows] = await db.query(
            `SELECT t.*, u.full_name as owner_name, u.email as owner_email
             FROM tenants t
             LEFT JOIN users u ON u.tenant_id = t.tenant_id
             WHERE t.tenant_id = ?`,
            [tenantId]
        );
        return rows[0] || null;
    },

    async updateStatus(tenantId, status) {
        const [result] = await db.query(
            'UPDATE tenants SET status = ? WHERE tenant_id = ?',
            [status, tenantId]
        );
        return result.affectedRows > 0;
    },

    async createStoreWithDetails({ businessName, description, ownerName, ownerEmail, passwordHash, branchName, planId }) {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            // 1. Insert Tenant
            const [tenantRes] = await conn.query(
                `INSERT INTO tenants (name, description, status) VALUES (?, ?, 'active')`,
                [businessName, description || '']
            );
            const tenantId = tenantRes.insertId;

            // 2. Insert Default Role
            const [roleRes] = await conn.query(
                `INSERT INTO roles (tenant_id, name, is_system) VALUES (?, 'Admin', 1)`,
                [tenantId]
            );
            const roleId = roleRes.insertId;

            // 3. Insert Branch
            const [branchRes] = await conn.query(
                `INSERT INTO branches (tenant_id, name, is_active, status) VALUES (?, ?, 1, 'approved')`,
                [tenantId, branchName || 'Main Branch']
            );
            const branchId = branchRes.insertId;

            // 4. Insert Owner User
            const [userRes] = await conn.query(
                `INSERT INTO users (tenant_id, branch_id, role_id, full_name, email, password_hash, status)
                 VALUES (?, ?, ?, ?, ?, ?, 'active')`,
                [tenantId, branchId, roleId, ownerName, ownerEmail, passwordHash]
            );

            // 5. Insert Subscription
            await conn.query(
                `INSERT INTO tenant_subscriptions (tenant_id, plan_id, branch_count, status, current_period_start, current_period_end)
                 VALUES (?, ?, 1, 'active', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH))`,
                [tenantId, planId || 1]
            );

            await conn.commit();
            return { tenantId, ownerId: userRes.insertId, branchId };
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }
};

module.exports = TenantModel;
