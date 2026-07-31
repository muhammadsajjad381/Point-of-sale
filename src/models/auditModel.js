const db = require('../../config/database');

const AuditModel = {
    async getLogs(search) {
        let query = `
            SELECT al.log_id as id, al.created_at as time, al.action, al.entity_type as target,
                   al.payload, al.ip_address as ip,
                   COALESCE(sa.full_name, u.full_name, 'System') as actor
            FROM audit_logs al
            LEFT JOIN super_admins sa ON sa.super_admin_id = al.super_admin_id
            LEFT JOIN users u ON u.user_id = al.user_id
        `;
        const params = [];

        if (search) {
            query += ' WHERE (al.action LIKE ? OR al.entity_type LIKE ? OR sa.full_name LIKE ? OR u.full_name LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY al.log_id DESC';

        const [rows] = await db.query(query, params);
        return rows;
    },

    async logAction({ tenantId, userId, superAdminId, action, entityType, payload, ipAddress }) {
        const [result] = await db.query(
            `INSERT INTO audit_logs (tenant_id, user_id, super_admin_id, action, entity_type, payload, ip_address)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                tenantId || null,
                userId || null,
                superAdminId || null,
                action,
                entityType,
                payload ? JSON.stringify(payload) : null,
                ipAddress || '127.0.0.1'
            ]
        );
        return result.insertId;
    }
};

module.exports = AuditModel;
