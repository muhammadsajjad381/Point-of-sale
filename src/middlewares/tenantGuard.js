module.exports = function tenantGuard(req, res, next) {
    if (!req.user || !req.user.tenant_id) {
        return res.status(403).json({ success: false, message: 'Forbidden: Tenant context missing.' });
    }
    next();
};
