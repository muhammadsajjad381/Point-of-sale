const express = require('express');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');

const superAuthRoutes = require('./routes/superAuth.routes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const authRoutes = require('./routes/authRoutes');
const tenantRoutes = require('./routes/tenantRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Point of Sale BE Service is running.' });
});

// API Routes
app.use('/api/v1', superAuthRoutes);
app.use('/api/v1/super-admin', superAdminRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tenant', tenantRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
