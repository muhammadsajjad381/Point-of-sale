# 🚀 Frontend Developer Handover & Integration Steps

This guide details everything a Frontend Developer needs to do to run the project and connect the React UI (`point-of-sale-fe`) to the Express MVC backend (`point-of-sale-be`).

---

## 💻 Part 1: How to Run the Project locally

### 1️⃣ Start Backend Server
```bash
cd point-of-sale-be
npm install
npm run seed     # Initializes MySQL tables & seeds default data
npm run dev      # Starts server on http://localhost:5000
```

### 2️⃣ Start Frontend Server
```bash
cd point-of-sale-fe
npm install
npm run dev      # Starts React Vite frontend on http://localhost:5173
```

---

## 🛠 Part 2: Code Integration Steps for Frontend Dev

### Step 1: Create an Axios API Central Instance
Create a file `src/services/api.js` inside `point-of-sale-fe`:
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Auto-attach Token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

---

### Step 2: Connect Pages to API Endpoints

#### 1. Super Admin Login (`src/pages/superadmin/login.jsx`)
Replace console log in `handleSubmit` with:
```javascript
import api from '../../services/api';

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await api.post('/sa-7hq2f9k3/auth/login', { email, password });
    if (response.data.success) {
      localStorage.setItem('token', response.data.token);
      window.location.href = '/'; // Navigate to Super Admin Dashboard
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Login failed');
  }
};
```

#### 2. Super Admin Dashboard (`src/pages/superadmin/dashboard.jsx`)
Fetch metrics inside `useEffect`:
```javascript
import { useEffect, useState } from 'react';
import api from '../../services/api';

useEffect(() => {
  api.get('/super-admin/dashboard').then((res) => {
    if (res.data.success) {
      const stats = res.data.data;
      settotalstores(stats.totalStores);
      setactivestores(stats.activeStores);
      setblockedstores(stats.blockedStores);
      setbranches(stats.totalBranches);
    }
  });
}, []);
```

#### 3. Store Management (`src/pages/superadmin/stores.jsx`)
Fetch dynamic stores list:
```javascript
useEffect(() => {
  api.get(`/super-admin/stores?status=${activeButton}`).then((res) => {
    if (res.data.success) {
      setStores(res.data.data);
      setFilteredStores(res.data.data);
    }
  });
}, [activeButton]);
```

#### 4. Create Store Form (`src/pages/superadmin/createStore.jsx`)
On Step 4 "Activate" button click:
```javascript
const handleCreateStore = async () => {
  try {
    const res = await api.post('/super-admin/stores', formData);
    if (res.data.success) {
      alert('Store created successfully!');
      window.location.href = '/stores';
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to create store');
  }
};
```

#### 5. Tenant Dashboard (`src/pages/tenenatAdmin/dashboardtenent.jsx`)
Fetch tenant metrics & sales chart data:
```javascript
useEffect(() => {
  api.get('/tenant/dashboard').then((res) => {
    if (res.data.success) {
      setMetrics(res.data.data);
    }
  });
}, []);
```

---

## 🔑 Test Credentials Reminder

- **Super Admin Login**: `admin@pos.com` / `SuperAdmin123!`
- **Tenant Admin Login**: `tenant@pos.com` / `Tenant123!`
