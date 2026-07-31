const db = require('../../config/database');

const SaleModel = {
    async getTenantDashboardMetrics(tenantId) {
        const [[totalSales]] = await db.query(
            'SELECT COALESCE(SUM(grand_total), 0) as total FROM sales WHERE tenant_id = ?',
            [tenantId]
        );
        const [[transactions]] = await db.query(
            'SELECT COUNT(*) as count FROM sales WHERE tenant_id = ?',
            [tenantId]
        );
        const [[lowStock]] = await db.query(
            'SELECT COUNT(*) as count FROM inventory_levels WHERE tenant_id = ? AND quantity <= reorder_level',
            [tenantId]
        );

        return {
            totalSales: parseFloat(totalSales.total || 0),
            transactionsCount: transactions.count || 0,
            lowStockCount: lowStock.count || 0,
            cashVariance: 0.00
        };
    },

    async createSale({ tenantId, branchId, userId, items, subtotal, discount, tax, grandTotal }) {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const [saleRes] = await conn.query(
                `INSERT INTO sales (tenant_id, branch_id, user_id, subtotal, discount, tax, grand_total, payment_status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'paid')`,
                [tenantId, branchId, userId, subtotal, discount || 0, tax || 0, grandTotal]
            );
            const saleId = saleRes.insertId;

            for (const item of items) {
                await conn.query(
                    `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal)
                     VALUES (?, ?, ?, ?, ?)`,
                    [saleId, item.productId, item.quantity, item.unitPrice, item.subtotal]
                );

                // Deduct Inventory
                await conn.query(
                    `UPDATE inventory_levels
                     SET quantity = quantity - ?
                     WHERE tenant_id = ? AND branch_id = ? AND product_id = ?`,
                    [item.quantity, tenantId, branchId, item.productId]
                );
            }

            await conn.commit();
            return { saleId };
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }
};

module.exports = SaleModel;
