const jwt = require('jsonwebtoken');

module.exports = function superAdminAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Access denied. No Super Admin token provided.' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.SA_JWT_SECRET || 'SuperAdminSecureJWTSecretKey_2026_v2!');
        if (decoded.role !== 'SUPER_ADMIN') {
            return res.status(403).json({ success: false, message: 'Forbidden. Super Admin access required.' });
        }
        req.superAdmin = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Invalid or expired Super Admin token.' });
    }
};
