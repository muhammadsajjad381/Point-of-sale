const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seedDatabase() {
    console.log('⚡ Starting Complete POS Database Initialization and Seeding...');
    const dbName = process.env.DB_NAME || 'pos_management_db';

    // Step 1: Connect to MySQL root to check/create database
    try {
        const rootConn = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });
        await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        console.log(`✅ Database '${dbName}' verified.`);
        await rootConn.end();
    } catch (err) {
        console.error('❌ Failed to connect to MySQL server:', err.message);
        process.exit(1);
    }

    // Step 2: Connect pool
    const db = require('../config/database');
    const connection = await db.getConnection();

    try {
        await connection.query('SET FOREIGN_KEY_CHECKS = 0;');

        const tablesToDrop = [
            'role_permissions', 'permissions', 'audit_logs', 'sale_items', 'sales',
            'pos_sessions', 'pos_registers', 'purchase_order_items', 'purchase_orders',
            'payment_transactions', 'suppliers', 'customers', 'stock_transactions',
            'inventory_levels', 'warehouses', 'product_variants', 'products', 'categories',
            'subscription_invoices', 'tenant_subscriptions', 'subscription_plans',
            'users', 'branches', 'roles', 'super_admins', 'tenants', 'system_logs', 'api_clients'
        ];

        for (const table of tablesToDrop) {
            await connection.query(`DROP TABLE IF EXISTS ${table};`);
        }
        console.log('✅ Cleared existing database tables.');

        const schemaFiles = [
            '01_platform_security.sql',
            '02_catalog_pricing.sql',
            '03_inventory_stock.sql',
            '04_stakeholders_finance.sql',
            '05_procurement.sql',
            '06_registers_pos.sql',
            '07_compliance_logs.sql'
        ];

        for (const file of schemaFiles) {
            const filePath = path.join(__dirname, 'schemas', file);
            if (fs.existsSync(filePath)) {
                const sqlContent = fs.readFileSync(filePath, 'utf8');
                const statements = sqlContent.split(';').map(s => s.trim()).filter(s => s.length > 0);
                for (const statement of statements) {
                    await connection.query(statement);
                }
                console.log(`  📄 Applied Schema: ${file}`);
            }
        }

        await connection.query('SET FOREIGN_KEY_CHECKS = 1;');

        // 1. Seed Super Admin
        const saPasswordHash = await bcrypt.hash('SuperAdmin123!', 10);
        await connection.query(
            `INSERT INTO super_admins (full_name, email, password_hash, status) VALUES (?, ?, ?, 'active')`,
            ['Primary Super Admin', 'admin@pos.com', saPasswordHash]
        );
        console.log('👤 Super Admin Seeded: admin@pos.com / SuperAdmin123!');

        // 2. Seed Subscription Plans
        const plans = [
            { name: 'Starter', cycle: 'monthly', price: 15.00, min_b: 1, max_b: 2 },
            { name: 'Growth', cycle: 'monthly', price: 25.00, min_b: 1, max_b: 5 },
            { name: 'Scale', cycle: 'monthly', price: 40.00, min_b: 1, max_b: null }
        ];
        for (const p of plans) {
            await connection.query(
                `INSERT INTO subscription_plans (name, billing_cycle, price_per_branch, min_branches, max_branches, is_active)
                 VALUES (?, ?, ?, ?, ?, 1)`,
                [p.name, p.cycle, p.price, p.min_b, p.max_b]
            );
        }
        console.log('📦 Subscription Plans Seeded.');

        // 3. Seed Default Tenants (Stores)
        const sampleStores = [
            { name: "Primora Store", desc: "Main Flagship Store", status: "active" },
            { name: "ElectroMart", desc: "Electronics Retail", status: "suspended" },
            { name: "GreenPlus Pharmacy", desc: "Healthcare & Pharmacy", status: "active" },
            { name: "City Store", desc: "Grocery & Mart", status: "blocked" },
            { name: "Mega Store", desc: "Departmental Store", status: "deleted" }
        ];

        for (const store of sampleStores) {
            await connection.query(
                `INSERT INTO tenants (name, description, status) VALUES (?, ?, ?)`,
                [store.name, store.desc, store.status]
            );
        }
        console.log('🏪 Stores/Tenants Seeded.');

        // 4. Seed Role for Tenant 1
        const [roleResult] = await connection.query(
            `INSERT INTO roles (tenant_id, name, is_system) VALUES (1, 'Admin', 1)`
        );
        const adminRoleId = roleResult.insertId;

        // 5. Seed Tenant Branch & Admin User
        const [branchResult] = await connection.query(
            `INSERT INTO branches (tenant_id, name, address, phone, is_active, status) VALUES (1, 'Main Branch', 'Downtown 123, City', '+923001234567', 1, 'approved')`
        );
        const branchId = branchResult.insertId;

        const tenantUserHash = await bcrypt.hash('Tenant123!', 10);
        await connection.query(
            `INSERT INTO users (tenant_id, branch_id, role_id, full_name, email, password_hash, status)
             VALUES (1, ?, ?, 'Ali Khan', 'tenant@pos.com', ?, 'active')`,
            [branchId, adminRoleId, tenantUserHash]
        );
        console.log('👤 Tenant Admin Seeded: tenant@pos.com / Tenant123!');

        // 6. Seed Subscription for Tenant 1
        await connection.query(
            `INSERT INTO tenant_subscriptions (tenant_id, plan_id, branch_count, billing_cycle, status, current_period_start, current_period_end)
             VALUES (1, 1, 1, 'monthly', 'active', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH))`
        );

        // 7. Seed Sample Categories & Products for Tenant 1
        const [catResult] = await connection.query(
            `INSERT INTO categories (tenant_id, name, description) VALUES (1, 'General Electronics', 'Gadgets and Electronics')`
        );
        const catId = catResult.insertId;

        const [prodResult] = await connection.query(
            `INSERT INTO products (tenant_id, category_id, name, sku, price, cost_price, is_active)
             VALUES (1, ?, 'Wireless Mouse', 'SKU-MOUSE-01', 25.00, 15.00, 1)`,
            [catId]
        );
        const prodId = prodResult.insertId;

        await connection.query(
            `INSERT INTO inventory_levels (tenant_id, branch_id, product_id, quantity, reorder_level)
             VALUES (1, ?, ?, 45, 10)`,
            [branchId, prodId]
        );

        // 8. Seed POS Register for Tenant 1
        await connection.query(
            `INSERT INTO pos_registers (tenant_id, branch_id, name, status) VALUES (1, ?, 'Register 01', 'active')`,
            [branchId]
        );

        // 9. Seed Audit Logs
        await connection.query(
            `INSERT INTO audit_logs (tenant_id, super_admin_id, action, entity_type, payload, ip_address)
             VALUES (1, 1, 'Suspended Store', 'Store', '{"target": "ElectroMart", "reason": "Payment failed after grace period"}', '192.168.2.30')`
        );

        console.log('🎉 Database Initialization & Seeding Completed Successfully!');
    } catch (err) {
        console.error('❌ Error during seeding:', err);
    } finally {
        connection.release();
        process.exit(0);
    }
}

seedDatabase();
