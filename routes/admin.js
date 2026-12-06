const express = require('express');
const admin = require('../controllers/admin');

const router = express.Router();

router.get('/products', admin.getProducts);
router.post('/products', admin.createProduct);
router.put('/products/:productId', admin.updateProduct);
router.delete('/products/:productId', admin.deleteProduct);

module.exports = router;
