const express = require('express');
const users = require('../controllers/users');

const router = express.Router();

router.post('/', users.createUser);
router.get('/:userId', users.getUser);

module.exports = router;
