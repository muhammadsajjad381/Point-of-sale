const db = require('../../config/database');

const StockModel = {
    async getInventoryLevels(tenantId, branchId) {
        let query = `
            SELECT il.*, p.name as product_name, p.sku, p.price, c.name as category_name
            FROM inventory_levels il
            JOIN products p ON p.product_id = il.product_id
            LEFT JOIN categories c ON c.category_id = p.category_id
            WHERE il.tenant_id = ?
        `;
        const params = [tenantId];

        if (branchId) {
            query += ' AND il.branch_id = ?';
            params.push(branchId);
        }

        const [rows] = await db.query(query, params);
        return rows;
    },

    async getLowStockItems(tenantId) {
        const [rows] = await db.query(
            `SELECT il.*, p.name as product_name, p.sku
             FROM inventory_levels il
             JOIN products p ON p.product_id = il.product_id
             WHERE il.tenant_id = ? AND il.quantity <= il.reorder_level`,
            [tenantId]
        );
        return rows;
    }
};

module.exports = StockModel;
