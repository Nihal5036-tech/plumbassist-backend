const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Route to search for products
router.get('/search', productController.search);

module.exports = router;
