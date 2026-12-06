const express = require('express');
const shop = require('../controllers/shop');

const router = express.Router();

router.get('/products', shop.getProducts);
router.get('/products/:productId', shop.getProduct);

module.exports = router;
