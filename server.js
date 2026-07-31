const app = require('./src/app');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(`🚀 POS Backend Server running on http://localhost:${PORT}`);
    console.log(`🛡️ Super Admin Secret Route: /api/v1/${process.env.SUPER_ADMIN_ROUTE_SECRET || 'sa-7hq2f9k3'}/auth/login`);
    console.log(`===================================================`);
});
