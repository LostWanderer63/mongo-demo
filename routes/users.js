const express = require('express');
const users = require('../controllers/users');

const router = express.Router();

router.post('/', users.createUser);
router.get('/:userId', users.getUser);
router.get('/:userId/cart', users.getCart);
router.post('/:userId/cart', users.addToCart);
router.delete('/:userId/cart/:productId', users.deleteFromCart);

module.exports = router;
