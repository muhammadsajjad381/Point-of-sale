const db = require('../../config/database');

const ProductModel = {
    async getProductsByTenant(tenantId, search) {
        let query = `
            SELECT p.*, c.name as category_name, il.quantity as stock_quantity
            FROM products p
            LEFT JOIN categories c ON c.category_id = p.category_id
            LEFT JOIN inventory_levels il ON il.product_id = p.product_id
            WHERE p.tenant_id = ?
        `;
        const params = [tenantId];

        if (search) {
            query += ' AND (p.name LIKE ? OR p.sku LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY p.product_id DESC';

        const [rows] = await db.query(query, params);
        return rows;
    },

    async createProduct({ tenantId, categoryId, name, sku, price, costPrice, stockQuantity, branchId }) {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const [prodRes] = await conn.query(
                `INSERT INTO products (tenant_id, category_id, name, sku, price, cost_price, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, 1)`,
                [tenantId, categoryId || null, name, sku || null, price || 0, costPrice || 0]
            );
            const productId = prodRes.insertId;

            if (branchId) {
                await conn.query(
                    `INSERT INTO inventory_levels (tenant_id, branch_id, product_id, quantity, reorder_level)
                     VALUES (?, ?, ?, ?, 5)`,
                    [tenantId, branchId, productId, stockQuantity || 0]
                );
            }

            await conn.commit();
            return { productId };
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }
};

module.exports = ProductModel;
