const express = require('express');
const users = require('../controllers/users');

const router = express.Router();

router.post('/', users.createUser);
router.get('/:userId', users.getUser);
router.get('/:userId/shop', users.getShopPage);
router.get('/:userId/cart', users.getCart);
router.get('/:userId/cart/page', users.getCartPage);
router.post('/:userId/cart', users.addToCart);
router.delete('/:userId/cart/:productId', users.deleteFromCart);
router.post('/:userId/cart/:productId/delete', users.deleteFromCart);
router.get('/:userId/orders', users.getOrders);
router.get('/:userId/orders/page', users.getOrdersPage);
router.post('/:userId/orders', users.createOrder);

module.exports = router;
