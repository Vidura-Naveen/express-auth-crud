// src/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');

// CRUD Routes
router.get('/', protect, authorize(['view_products']), productController.getProducts);
router.get('/:id', protect, authorize(['view_products']), productController.getProduct);
router.post('/', protect, authorize(['create_product']), productController.createProduct);
router.put('/:id', protect, authorize(['update_product']), productController.updateProduct);
router.delete('/:id', protect, authorize(['delete_product']), productController.deleteProduct);

module.exports = router;
