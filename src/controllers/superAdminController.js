const SuperAdminModel = require('../models/superAdminModel');
const TenantModel = require('../models/tenantModel');
const AuditModel = require('../models/auditModel');
const IntegrationModel = require('../models/integrationModel');
const bcrypt = require('bcryptjs');

const superAdminController = {
    async getDashboardStats(req, res, next) {
        try {
            const stats = await SuperAdminModel.getDashboardStats();
            res.json({ success: true, data: stats });
        } catch (err) {
            next(err);
        }
    },

    async getStores(req, res, next) {
        try {
            const { status, search } = req.query;
            const stores = await TenantModel.getAllStores(status, search);
            res.json({ success: true, data: stores });
        } catch (err) {
            next(err);
        }
    },

    async createStore(req, res, next) {
        try {
            const { businessName, description, ownerName, ownerEmail, password, branchName, planId } = req.body;
            if (!businessName || !ownerEmail || !password) {
                return res.status(400).json({ success: false, message: 'Business name, owner email and password are required.' });
            }

            const passwordHash = await bcrypt.hash(password, 10);
            const result = await TenantModel.createStoreWithDetails({
                businessName,
                description,
                ownerName,
                ownerEmail,
                passwordHash,
                branchName,
                planId
            });

            await AuditModel.logAction({
                superAdminId: req.superAdmin.super_admin_id,
                action: 'Create Store',
                entityType: 'Store',
                payload: { storeId: result.tenantId, businessName, ownerEmail },
                ipAddress: req.ip
            });

            res.status(201).json({
                success: true,
                message: 'Store created successfully.',
                data: result
            });
        } catch (err) {
            next(err);
        }
    },

    async updateStoreStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { status, reason } = req.body;

            const updated = await TenantModel.updateStatus(id, status);
            if (!updated) {
                return res.status(404).json({ success: false, message: 'Store not found.' });
            }

            await AuditModel.logAction({
                superAdminId: req.superAdmin.super_admin_id,
                action: `${status.charAt(0).toUpperCase() + status.slice(1)} Store`,
                entityType: 'Store',
                payload: { storeId: id, newStatus: status, reason },
                ipAddress: req.ip
            });

            res.json({ success: true, message: `Store status updated to ${status}.` });
        } catch (err) {
            next(err);
        }
    },

    async getAuditLogs(req, res, next) {
        try {
            const { search } = req.query;
            const logs = await AuditModel.getLogs(search);
            res.json({ success: true, data: logs });
        } catch (err) {
            next(err);
        }
    },

    async getIntegrations(req, res, next) {
        try {
            const { search } = req.query;
            const integrations = await IntegrationModel.getIntegrations(search);
            res.json({ success: true, data: integrations });
        } catch (err) {
            next(err);
        }
    },

    async createApiKey(req, res, next) {
        try {
            const { tenantId, clientName } = req.body;
            const keys = await IntegrationModel.createApiKey(tenantId, clientName);
            res.status(201).json({
                success: true,
                message: 'Store API key generated successfully.',
                data: keys
            });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = superAdminController;
