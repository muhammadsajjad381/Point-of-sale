const ProductModel = require('../models/productModel');

const productController = {
    async getProducts(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const { search } = req.query;
            const products = await ProductModel.getProductsByTenant(tenantId, search);
            res.json({ success: true, data: products });
        } catch (err) {
            next(err);
        }
    },

    async createProduct(req, res, next) {
        try {
            const tenantId = req.user.tenant_id;
            const branchId = req.user.branch_id;
            const { name, sku, price, costPrice, stockQuantity, categoryId } = req.body;

            if (!name) {
                return res.status(400).json({ success: false, message: 'Product name is required.' });
            }

            const result = await ProductModel.createProduct({
                tenantId,
                branchId,
                categoryId,
                name,
                sku,
                price,
                costPrice,
                stockQuantity
            });

            res.status(201).json({
                success: true,
                message: 'Product created successfully.',
                data: result
            });
        } catch (err) {
            next(err);
        }
    }
};

module.exports = productController;
