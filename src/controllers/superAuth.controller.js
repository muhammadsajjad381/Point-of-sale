const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const SuperAdminModel = require('../models/superAdminModel');

const superAuthController = {
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ success: false, message: 'Email and password are required.' });
            }

            const superAdmin = await SuperAdminModel.findByEmail(email);
            if (!superAdmin) {
                return res.status(401).json({ success: false, message: 'Invalid Super Admin credentials.' });
            }

            const isMatch = await bcrypt.compare(password, superAdmin.password_hash);
            if (!isMatch) {
                return res.status(401).json({ success: false, message: 'Invalid Super Admin credentials.' });
            }

            const token = jwt.sign(
                {
                    super_admin_id: superAdmin.super_admin_id,
                    email: superAdmin.email,
                    full_name: superAdmin.full_name,
                    role: 'SUPER_ADMIN'
                },
                process.env.SA_JWT_SECRET || 'SuperAdminSecureJWTSecretKey_2026_v2!',
                { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
            );

            return res.json({
                success: true,
                message: 'Super Admin authenticated successfully.',
                token,
                user: {
                    id: superAdmin.super_admin_id,
                    name: superAdmin.full_name,
                    email: superAdmin.email,
                    role: 'SUPER_ADMIN'
                }
            });
        } catch (err) {
            next(err);
        }
    },

    async me(req, res, next) {
        try {
            const superAdmin = await SuperAdminModel.findById(req.superAdmin.super_admin_id);
            res.json({ success: true, user: superAdmin });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = superAuthController;
