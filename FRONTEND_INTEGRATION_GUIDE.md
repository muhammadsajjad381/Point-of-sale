# 🚀 POS Frontend-to-Backend Integration Guide (For Junior Developers)

This guide provides step-by-step instructions for connecting the React frontend (`point-of-sale-fe`) to the Node.js Express MVC backend (`point-of-sale-be`).

---

## 📌 Base URL & Headers Setup

- **Base Server URL**: `http://localhost:5000`
- **Content-Type**: `application/json`

### 🔑 Authentication Header Format
For all protected routes, include the JWT token received after login in the request header:
```javascript
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

---

## 🛠 Step-by-Step API Integration per Screen / Page

---

### 1️⃣ Super Admin Login (`src/pages/superadmin/login.jsx`)

- **Goal**: Authenticate Super Admin and obtain a Super Admin JWT token.
- **HTTP Method**: `POST`
- **API Endpoint**: `http://localhost:5000/api/v1/sa-7hq2f9k3/auth/login`
- **Request Body**:
```json
{
  "email": "admin@pos.com",
  "password": "SuperAdmin123!"
}
```
- **Response Handling**:
```javascript
// Example using fetch or axios:
const response = await fetch('http://localhost:5000/api/v1/sa-7hq2f9k3/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const data = await response.json();

if (data.success) {
  // Save token in localStorage / Context
  localStorage.setItem('superAdminToken', data.token);
  // Navigate to / dashboard
} else {
  alert(data.message);
}
```

---

### 2️⃣ Super Admin Dashboard (`src/pages/superadmin/dashboard.jsx`)

- **Goal**: Fetch total stores, active stores, blocked stores, and branch metrics.
- **HTTP Method**: `GET`
- **API Endpoint**: `http://localhost:5000/api/v1/super-admin/dashboard`
- **Headers**: `Authorization: Bearer <superAdminToken>`
- **Example Usage**:
```javascript
const response = await fetch('http://localhost:5000/api/v1/super-admin/dashboard', {
  headers: { 'Authorization': `Bearer ${localStorage.getItem('superAdminToken')}` }
});
const { data } = await response.json();
// data contains: { totalStores, activeStores, blockedStores, totalBranches }
```

---

### 3️⃣ Store Management (`src/pages/superadmin/stores.jsx`)

- **Goal**: Display all stores, filter by status (`active`, `blocked`, `suspended`, `deleted`), and search.
- **HTTP Method**: `GET`
- **API Endpoint**: `http://localhost:5000/api/v1/super-admin/stores?status=active&search=primora`
- **Headers**: `Authorization: Bearer <superAdminToken>`
- **Update Store Status Endpoint**:
  - `PUT` `http://localhost:5000/api/v1/super-admin/stores/:id/status`
  - Body: `{ "status": "blocked", "reason": "Non-payment" }`

---

### 4️⃣ Create Store Wizard (`src/pages/superadmin/createStore.jsx`)

- **Goal**: Create a new business store along with tenant admin user and default branch.
- **HTTP Method**: `POST`
- **API Endpoint**: `http://localhost:5000/api/v1/super-admin/stores`
- **Headers**: `Authorization: Bearer <superAdminToken>`
- **Request Body**:
```json
{
  "businessName": "New Mart Store",
  "description": "Retail Grocery Mart",
  "ownerName": "John Doe",
  "ownerEmail": "owner@newmart.com",
  "password": "Password123!",
  "branchName": "Main Branch",
  "planId": 1
}
```

---

### 5️⃣ Audit Logs (`src/pages/superadmin/auditLogs.jsx`)

- **Goal**: View system security & audit trail.
- **HTTP Method**: `GET`
- **API Endpoint**: `http://localhost:5000/api/v1/super-admin/audit-logs`
- **Headers**: `Authorization: Bearer <superAdminToken>`

---

### 6️⃣ Integrations & API Keys (`src/pages/superadmin/integrations.jsx`)

- **Goal**: View integration sync statuses and generate store-scoped API keys.
- **Fetch Integrations Status**: `GET` `http://localhost:5000/api/v1/super-admin/integrations`
- **Create Store API Key**: `POST` `http://localhost:5000/api/v1/super-admin/integrations/api-keys`
  - Body: `{ "tenantId": 1, "clientName": "E-Commerce Sync Plugin" }`

---

### 7️⃣ Tenant User Login

- **Goal**: Authenticate Tenant Owners, Managers, and Cashiers.
- **HTTP Method**: `POST`
- **API Endpoint**: `http://localhost:5000/api/v1/auth/login`
- **Request Body**:
```json
{
  "email": "tenant@pos.com",
  "password": "Tenant123!"
}
```
- **Response**: Returns tenant token, store info, branch ID, and role.

---

### 8️⃣ Tenant Dashboard (`src/pages/tenenatAdmin/dashboardtenent.jsx`)

- **Goal**: Display tenant total sales, transaction counts, low stock alerts, and sales graph data.
- **HTTP Method**: `GET`
- **API Endpoint**: `http://localhost:5000/api/v1/tenant/dashboard`
- **Headers**: `Authorization: Bearer <tenantToken>`

---

### 9️⃣ Cashier / POS Checkout (`src/pages/tenenatAdmin/components/cashier.jsx`)

- **Goal**: Process sales transactions and auto-deduct inventory.
- **HTTP Method**: `POST`
- **API Endpoint**: `http://localhost:5000/api/v1/tenant/pos/checkout`
- **Headers**: `Authorization: Bearer <tenantToken>`
- **Request Body**:
```json
{
  "items": [
    { "productId": 1, "quantity": 2, "unitPrice": 25.00, "subtotal": 50.00 }
  ],
  "subtotal": 50.00,
  "discount": 0.00,
  "tax": 0.00,
  "grandTotal": 50.00
}
```

---

### 🔟 Inventory & Products Management (`src/pages/tenenatAdmin/components/inventory.jsx`)

- **Get Products List**: `GET` `http://localhost:5000/api/v1/tenant/products`
- **Add New Product**: `POST` `http://localhost:5000/api/v1/tenant/products`
  - Body: `{ "name": "Keyboard", "sku": "KB-01", "price": 45.00, "stockQuantity": 20 }`
- **Get Low Stock Items**: `GET` `http://localhost:5000/api/v1/tenant/inventory/low-stock`

---

### 1️⃣1️⃣ Reports & Accounting (`src/pages/tenenatAdmin/components/reports.jsx` & `accounting.jsx`)

- **Financial Summary**: `GET` `http://localhost:5000/api/v1/tenant/reports/summary`
- **General Ledger Entries**: `GET` `http://localhost:5000/api/v1/tenant/accounting`

---

### 1️⃣2️⃣ Approvals Workflow (`src/pages/tenenatAdmin/components/approvels.jsx`)

- **Get Pending Approvals**: `GET` `http://localhost:5000/api/v1/tenant/approvals`
- **Approve/Reject Item**: `PUT` `http://localhost:5000/api/v1/tenant/approvals/:id`
  - Body: `{ "action": "approve" }`

---

## ⚡ Seeded Credentials for Testing

| Role | Email | Password | Access Secret / Notes |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@pos.com` | `SuperAdmin123!` | Uses Super Admin Login Route |
| **Tenant Admin** | `tenant@pos.com` | `Tenant123!` | Uses Tenant Auth Login Route |

---
