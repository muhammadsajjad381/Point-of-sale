const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');

const authController = {
    async login(req, res, next) {
        try {
            const { email, password, tenantId } = req.body;
            if (!email || !password) {
                return res.status(400).json({ success: false, message: 'Email and password are required.' });
            }

            const user = await UserModel.findByEmailAndTenant(email, tenantId);
            if (!user) {
                return res.status(401).json({ success: false, message: 'Invalid credentials or account inactive.' });
            }

            if (user.tenant_status !== 'active') {
                return res.status(403).json({ success: false, message: `Access denied. Store is currently ${user.tenant_status}.` });
            }

            const isMatch = await bcrypt.compare(password, user.password_hash);
            if (!isMatch) {
                return res.status(401).json({ success: false, message: 'Invalid credentials.' });
            }

            const token = jwt.sign(
                {
                    user_id: user.user_id,
                    tenant_id: user.tenant_id,
                    branch_id: user.branch_id,
                    role_id: user.role_id,
                    email: user.email,
                    role_name: user.role_name || 'Staff'
                },
                process.env.JWT_SECRET || 'TenantUserSecureJWTSecretKey_2026_v2!',
                { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
            );

            return res.json({
                success: true,
                message: 'Login successful.',
                token,
                user: {
                    id: user.user_id,
                    tenantId: user.tenant_id,
                    tenantName: user.tenant_name,
                    branchId: user.branch_id,
                    branchName: user.branch_name,
                    fullName: user.full_name,
                    email: user.email,
                    role: user.role_name || 'Staff'
                }
            });
        } catch (err) {
            next(err);
        }
    },

    async me(req, res, next) {
        try {
            const user = await UserModel.findById(req.user.user_id);
            res.json({ success: true, user });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = authController;
