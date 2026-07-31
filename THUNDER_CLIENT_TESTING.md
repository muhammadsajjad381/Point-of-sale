# ⚡ Thunder Client API Testing Guide for POS Backend

This step-by-step guide explains how to test all backend APIs in VS Code using the **Thunder Client** extension.

---

## 🚀 Step 0: Ensure Backend Server is Running

Before testing, open a terminal in `point-of-sale-be` and run:
```bash
npm run dev
```
- **Server Base URL**: `http://localhost:5000`

---

## 🔑 Part 1: Super Admin API Testing Flow

### 1️⃣ Super Admin Login (Get Token)
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/sa-7hq2f9k3/auth/login`
- **Headers**:
  - `Content-Type`: `application/json`
- **Body (JSON)**:
```json
{
  "email": "admin@pos.com",
  "password": "SuperAdmin123!"
}
```
- **Action**: Copy the returned `"token"` string from the JSON response.

---

### 2️⃣ Super Admin Dashboard Metrics
- **Method**: `GET`
- **URL**: `http://localhost:5000/api/v1/super-admin/dashboard`
- **Headers**:
  - `Authorization`: `Bearer <PASTE_SUPER_ADMIN_TOKEN_HERE>`

---

### 3️⃣ Get All Stores (Filter & Search)
- **Method**: `GET`
- **URL**: `http://localhost:5000/api/v1/super-admin/stores?status=all`
- **Headers**:
  - `Authorization`: `Bearer <PASTE_SUPER_ADMIN_TOKEN_HERE>`

---

### 4️⃣ Create New Store
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/super-admin/stores`
- **Headers**:
  - `Content-Type`: `application/json`
  - `Authorization`: `Bearer <PASTE_SUPER_ADMIN_TOKEN_HERE>`
- **Body (JSON)**:
```json
{
  "businessName": "Galaxy Super Store",
  "description": "Electronics & Home Appliances",
  "ownerName": "Usman Tariq",
  "ownerEmail": "usman@galaxystore.com",
  "password": "Password123!",
  "branchName": "Main Branch",
  "planId": 1
}
```

---

### 5️⃣ Update Store Status (Block / Suspend / Activate)
- **Method**: `PUT`
- **URL**: `http://localhost:5000/api/v1/super-admin/stores/2/status`
- **Headers**:
  - `Content-Type`: `application/json`
  - `Authorization`: `Bearer <PASTE_SUPER_ADMIN_TOKEN_HERE>`
- **Body (JSON)**:
```json
{
  "status": "blocked",
  "reason": "Payment grace period expired"
}
```

---

### 6️⃣ Audit Logs
- **Method**: `GET`
- **URL**: `http://localhost:5000/api/v1/super-admin/audit-logs`
- **Headers**:
  - `Authorization`: `Bearer <PASTE_SUPER_ADMIN_TOKEN_HERE>`

---

### 7️⃣ Create Store API Key
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/super-admin/integrations/api-keys`
- **Headers**:
  - `Content-Type`: `application/json`
  - `Authorization`: `Bearer <PASTE_SUPER_ADMIN_TOKEN_HERE>`
- **Body (JSON)**:
```json
{
  "tenantId": 1,
  "clientName": "Shopify E-Commerce Integration"
}
```

---

## 🏪 Part 2: Tenant Admin & Staff API Testing Flow

### 8️⃣ Tenant Admin Login (Get Tenant Token)
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/auth/login`
- **Headers**:
  - `Content-Type`: `application/json`
- **Body (JSON)**:
```json
{
  "email": "tenant@pos.com",
  "password": "Tenant123!"
}
```
- **Action**: Copy the returned `"token"` string.

---

### 9️⃣ Tenant Dashboard Metrics
- **Method**: `GET`
- **URL**: `http://localhost:5000/api/v1/tenant/dashboard`
- **Headers**:
  - `Authorization`: `Bearer <PASTE_TENANT_TOKEN_HERE>`

---

### 🔟 Get Tenant Product Catalog
- **Method**: `GET`
- **URL**: `http://localhost:5000/api/v1/tenant/products`
- **Headers**:
  - `Authorization`: `Bearer <PASTE_TENANT_TOKEN_HERE>`

---

### 1️⃣1️⃣ Create Product
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/tenant/products`
- **Headers**:
  - `Content-Type`: `application/json`
  - `Authorization`: `Bearer <PASTE_TENANT_TOKEN_HERE>`
- **Body (JSON)**:
```json
{
  "name": "USB-C Fast Charger",
  "sku": "SKU-CHG-01",
  "price": 20.00,
  "costPrice": 10.00,
  "stockQuantity": 50
}
```

---

### 1️⃣2️⃣ Low Stock Items Alert List
- **Method**: `GET`
- **URL**: `http://localhost:5000/api/v1/tenant/inventory/low-stock`
- **Headers**:
  - `Authorization`: `Bearer <PASTE_TENANT_TOKEN_HERE>`

---

### 1️⃣3️⃣ POS Cashier Checkout Sale
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/v1/tenant/pos/checkout`
- **Headers**:
  - `Content-Type`: `application/json`
  - `Authorization`: `Bearer <PASTE_TENANT_TOKEN_HERE>`
- **Body (JSON)**:
```json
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
  "discount": 5.00,
  "tax": 0.00,
  "grandTotal": 45.00
}
```

---

### 1️⃣4️⃣ Reports & Accounting Ledger
- **Financial Summary**: `GET` `http://localhost:5000/api/v1/tenant/reports/summary`
- **Accounting Entries**: `GET` `http://localhost:5000/api/v1/tenant/accounting`
- **Headers**: `Authorization`: `Bearer <PASTE_TENANT_TOKEN_HERE>`

---

## 💡 Pro Tip for Thunder Client Setup:
In Thunder Client, click on **Auth** -> **Bearer Token** tab for any request and paste your Token. You don't need to manually type `Bearer ` in headers if you use the Auth tab!
