# Multi-Tenant Point of Sale (POS) Backend API

A modular, multi-tenant Point of Sale (POS) backend built with **Node.js**, **Express 5**, and **MySQL (`mysql2`)**. It separates platform administration (**Super Admin**) from tenant store operations (**Tenant / Branch / Cashier**) using isolated JWT authentication planes, tenant-scoped queries, transactional inventory deduction, and an extensible 28-table MySQL schema.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Architecture](#database-architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Database Initialization & Seeding](#database-initialization--seeding)
  - [Running the Server](#running-the-server)
- [Authentication & Security](#authentication--security)
- [API Reference](#api-reference)
  - [Health Check](#health-check)
  - [Super Admin Authentication](#super-admin-authentication)
  - [Super Admin Management](#super-admin-management)
  - [Tenant Authentication](#tenant-authentication)
  - [Tenant & POS Operations](#tenant--pos-operations)
- [Implementation Notes](#implementation-notes)
- [License](#license)

---

## Features

- **Multi-Tenant Isolation**: Every tenant entity, catalog item, inventory record, and sale is scoped by `tenant_id` and protected by `authMiddleware` + `tenantGuard`.
- **Dual-Plane JWT Security**:
  - **Super Admin plane** uses a configurable obfuscated login path (`SUPER_ADMIN_ROUTE_SECRET`), a dedicated `SA_JWT_SECRET`, and `SUPER_ADMIN` role checks.
  - **Tenant plane** uses `JWT_SECRET`, verifies store `status === 'active'` at login, and injects `tenant_id` and `branch_id` into request context.
- **Transactional Store Onboarding**: Creating a store atomically provisions the tenant, default `Admin` role, approved `Main Branch`, owner user account, and initial subscription inside a single MySQL transaction.
- **Branch Approval Workflow**: Supports reviewing and approving/rejecting pending branch requests (`pending_approval` → `approved` / `rejected`).
- **Catalog & Branch Inventory Tracking**: Manage tenant products, initial branch stock levels, and low-stock threshold alerts (`quantity <= reorder_level`).
- **Atomic POS Checkout**: Records `sales` and `sale_items` while deducting branch `inventory_levels` inside an ACID transaction with automatic rollback on failure.
- **Audit Logs & API Key Provisioning**: Logs Super Admin actions (`audit_logs`) with JSON payloads and client IP, and issues `pk_live_` / `sk_live_` API credentials (`api_clients`) with SHA-256 secret hashing.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js |
| Framework | Express `^5.2.1` |
| Database | MySQL (`mysql2 ^3.23.0` promise pool) |
| Authentication | JSON Web Tokens (`jsonwebtoken ^9.0.3`) |
| Password Hashing | `bcryptjs ^3.0.3` |
| Middleware & Config | `cors ^2.8.6`, `dotenv ^17.4.2` |
| Dev Runner | `nodemon ^3.1.14` |

---

## Project Structure

```text
Point-of-sale/
├── APISnapshots/                   # API testing screenshots
├── config/
│   └── database.js                 # MySQL connection pool configuration
├── database/
│   ├── schemas/
│   │   ├── 01_platform_security.sql    # Tenants, super_admins, roles, users, branches, RBAC, audit_logs
│   │   ├── 02_catalog_pricing.sql      # Plans, subscriptions, invoices, categories, products, variants
│   │   ├── 03_inventory_stock.sql      # Warehouses, inventory_levels, stock_transactions
│   │   ├── 04_stakeholders_finance.sql # Customers, suppliers, payment_transactions
│   │   ├── 05_procurement.sql          # Purchase orders and PO items
│   │   ├── 06_registers_pos.sql        # POS registers, sessions, sales, sale_items
│   │   └── 07_compliance_logs.sql      # System logs and tenant API clients
│   └── seed.js                     # Automated DB creation, schema migration, and seed script
├── src/
│   ├── controllers/
│   │   ├── approvalController.js
│   │   ├── authController.js
│   │   ├── branchController.js
│   │   ├── inventoryController.js
│   │   ├── posController.js
│   │   ├── productController.js
│   │   ├── reportController.js
│   │   ├── superAdminController.js
│   │   ├── superAuth.controller.js
│   │   └── tenantController.js
│   ├── middlewares/
│   │   ├── authMiddleware.js           # Verifies Tenant JWT
│   │   ├── errorHandler.js             # Global JSON error handler
│   │   ├── superAdminAuth.middleware.js# Verifies Super Admin JWT & role
│   │   └── tenantGuard.js              # Ensures req.user.tenant_id is present
│   ├── models/
│   │   ├── auditModel.js
│   │   ├── branchModel.js
│   │   ├── integrationModel.js
│   │   ├── productModel.js
│   │   ├── saleModel.js
│   │   ├── stockModel.js
│   │   ├── superAdminModel.js
│   │   ├── tenantModel.js
│   │   └── userModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── superAdminRoutes.js
│   │   ├── superAuth.routes.js
│   │   └── tenantRoutes.js
│   └── app.js                      # Express app setup, routes, 404 & error handlers
├── .env                            # Local environment variables (not for production secrets)
├── package.json
└── server.js                       # HTTP server entry point
```

---

## Database Architecture

The schema is organized into **7 domain modules** (28 InnoDB tables using `utf8mb4_unicode_ci`):

1. **`01_platform_security.sql`** — `tenants`, `super_admins`, `roles`, `users`, `branches`, `permissions`, `role_permissions`, `audit_logs`
2. **`02_catalog_pricing.sql`** — `subscription_plans`, `tenant_subscriptions`, `subscription_invoices`, `categories`, `products`, `product_variants`
3. **`03_inventory_stock.sql`** — `warehouses`, `inventory_levels`, `stock_transactions`
4. **`04_stakeholders_finance.sql`** — `customers`, `suppliers`, `payment_transactions`
5. **`05_procurement.sql`** — `purchase_orders`, `purchase_order_items`
6. **`06_registers_pos.sql`** — `pos_registers`, `pos_sessions`, `sales`, `sale_items`
7. **`07_compliance_logs.sql`** — `system_logs`, `api_clients`

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **MySQL** (v8.0+ or MariaDB compatible with `JSON` columns and `InnoDB`)

### Installation

```bash
git clone <your-repository-url>
cd Point-of-sale
npm install
```

### Environment Variables

Create or update the `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development

# MySQL Connection
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=pos_management_db

# JWT Configuration
JWT_SECRET=replace_with_strong_tenant_jwt_secret
SA_JWT_SECRET=replace_with_strong_super_admin_jwt_secret
JWT_EXPIRES_IN=8h

# Obfuscated Super Admin Auth Route Segment
SUPER_ADMIN_ROUTE_SECRET=sa-7hq2f9k3
```

> **Note:** All variables above have fallback defaults in code for local development, but you should always set strong, unique values for `JWT_SECRET`, `SA_JWT_SECRET`, and `SUPER_ADMIN_ROUTE_SECRET` in any shared or production environment.

### Database Initialization & Seeding

Run the seed script to create the database (`pos_management_db` by default), execute all schema files in `database/schemas/`, and populate starter data:

```bash
npm run seed
```

> **Warning:** `database/seed.js` drops and recreates all 28 tables before seeding. Do **not** run it against a database with live production data.

#### Default Seeded Data & Credentials

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Super Admin** | `admin@pos.com` | `SuperAdmin123!` | Active platform administrator |
| **Tenant Admin** | `tenant@pos.com` | `Tenant123!` | Owner of `Primora Store` (`tenant_id: 1`, `Main Branch`) |

The seed script also inserts:
- **Subscription Plans**: `Starter` (\$15/branch), `Growth` (\$25/branch), `Scale` (\$40/branch)
- **5 Sample Stores**: `Primora Store` (`active`), `ElectroMart` (`suspended`), `GreenPlus Pharmacy` (`active`), `City Store` (`blocked`), `Mega Store` (`deleted`)
- **Sample Catalog & POS**: Category `General Electronics`, product `Wireless Mouse` (`SKU-MOUSE-01`, price `25.00`, stock `45`, reorder level `10`), and `Register 01`
- **Sample Audit Log**: Initial store suspension log entry

### Running the Server

```bash
# Development mode (auto-restarts with nodemon)
npm run dev

# Production mode
npm start
```

When running on the default port, the console prints:

```text
POS Backend Server running on http://localhost:5000
Super Admin Secret Route: /api/v1/sa-7hq2f9k3/auth/login
```

---

## Authentication & Security

- Passwords are hashed with `bcryptjs` (salt rounds: `10`).
- Protected endpoints expect a standard Bearer token header:

```http
Authorization: Bearer <jwt_token>
```

- **Tenant Access Rules**:
  - Tenants whose status is `suspended`, `blocked`, or `deleted` are rejected with `403 Forbidden` during login.
  - All `/api/v1/tenant/*` routes pass through `authMiddleware` and `tenantGuard` (requiring a valid `tenant_id` claim).
- **Super Admin Access Rules**:
  - Login and profile routes are mounted under `/api/v1/${SUPER_ADMIN_ROUTE_SECRET}/auth/*`.
  - All `/api/v1/super-admin/*` routes verify the token against `SA_JWT_SECRET` and enforce `decoded.role === 'SUPER_ADMIN'`.

---

## API Reference

Base URL: `http://localhost:5000`

### Health Check

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | None | Returns service health status |

---

### Super Admin Authentication

Replace `{secret}` with `SUPER_ADMIN_ROUTE_SECRET` (default: `sa-7hq2f9k3`).

| Method | Endpoint | Auth | Body / Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/{secret}/auth/login` | None | `{ "email", "password" }` — Returns Super Admin JWT & profile |
| `GET` | `/api/v1/{secret}/auth/me` | Super Admin JWT | Returns authenticated Super Admin profile |

---

### Super Admin Management

All endpoints below are prefixed with `/api/v1/super-admin` and require a **Super Admin JWT**.

| Method | Endpoint | Query / Body | Description |
| --- | --- | --- | --- |
| `GET` | `/dashboard` | — | Platform totals: stores (total, active, blocked, suspended) & branches |
| `GET` | `/stores` | `?status=&search=` | List stores filtered by status (`all`, `active`, `suspended`, `blocked`, `deleted`) or search term |
| `POST` | `/stores` | `{ businessName, description, ownerName, ownerEmail, password, branchName, planId }` | Atomically creates store, Admin role, Main Branch, owner user, and subscription (`201`) |
| `PUT` / `PATCH` | `/stores/:id/status` | `{ status, reason }` | Updates store status and writes an entry to `audit_logs` |
| `GET` | `/branches/pending` | — | Lists branches with `status = 'pending_approval'` |
| `PUT` / `PATCH` | `/branches/:branchId/status` | `{ status, rejectionReason }` | Approves or rejects a branch request (`approved` activates `is_active = 1`) |
| `GET` | `/audit-logs` | `?search=` | Lists audit trail entries across actions, entities, and actors |
| `GET` | `/integrations` | `?search=` | Lists tenant API client integrations |
| `POST` | `/integrations/api-keys` | `{ tenantId, clientName }` | Generates a `pk_live_` key and `sk_live_` secret (stored as SHA-256 hash) |

---

### Tenant Authentication

| Method | Endpoint | Auth | Body / Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | None | `{ "email", "password", "tenantId"? }` — Validates credentials & active store status; returns Tenant JWT |
| `GET` | `/api/v1/auth/me` | Tenant JWT | Returns authenticated tenant user profile with role, branch, and store info |

---

### Tenant & POS Operations

All endpoints below are prefixed with `/api/v1/tenant` and require a **Tenant JWT** (`authMiddleware` + `tenantGuard`).

| Method | Endpoint | Query / Body | Description |
| --- | --- | --- | --- |
| `GET` | `/dashboard` | — | Live sales sum, transaction count, low-stock count, cash variance, and sales graph series |
| `GET` | `/profile` | — | Returns tenant profile and owner details |
| `GET` | `/branches` | — | Lists branches belonging to the authenticated tenant |
| `GET` | `/products` | `?search=` | Lists tenant products joined with category and stock quantity |
| `POST` | `/products` | `{ name, sku, price, costPrice, stockQuantity, categoryId }` | Creates product and initializes branch `inventory_levels` if `branchId` is on the user token |
| `GET` | `/inventory` | `?branchId=` | Returns branch inventory levels joined with product & category info |
| `GET` | `/inventory/low-stock` | — | Lists items where `quantity <= reorder_level` |
| `POST` | `/pos/checkout` | `{ items: [{ productId, quantity, unitPrice, subtotal }], subtotal?, discount?, tax?, grandTotal, branchId? }` | Runs transactional checkout: creates `sales`, `sale_items`, and deducts `inventory_levels` |
| `GET` | `/reports/summary` | — | Returns financial summary & top-selling items |
| `GET` | `/accounting` | — | Returns cash-in-hand, AR/AP, and ledger entries |
| `GET` | `/approvals` | — | Lists pending operational approval requests |
| `PUT` / `PATCH` | `/approvals/:id` | `{ action }` | Processes an approval request |

#### Example POS Checkout Request

```json
POST /api/v1/tenant/pos/checkout
Authorization: Bearer <tenant_jwt_token>
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 2,
      "unitPrice": 25.00,
      "subtotal": 50.00
    }
  ],
  "subtotal": 50.00,
  "discount": 0,
  "tax": 0,
  "grandTotal": 50.00
}
```

---

## Implementation Notes

- **Placeholder / Sample Responses**: `GET /api/v1/tenant/reports/summary`, `GET /api/v1/tenant/accounting`, `GET /api/v1/tenant/approvals`, `PUT|PATCH /api/v1/tenant/approvals/:id`, and the `salesGraph` array in `GET /api/v1/tenant/dashboard` currently return static/sample data. Additionally, `GET /api/v1/super-admin/integrations` falls back to sample rows when `api_clients` has no matching records.
- **Extended Schema Ready**: Tables for `product_variants`, `warehouses`, `stock_transactions`, `customers`, `suppliers`, `purchase_orders`, `pos_sessions`, `payment_transactions`, `subscription_invoices`, `permissions`, and `system_logs` are already provisioned in `database/schemas/` for future endpoint expansion.
- **API Snapshots**: Sample API response screenshots are stored in `APISnapshots/`.

---

## License

ISC
