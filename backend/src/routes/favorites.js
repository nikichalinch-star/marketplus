const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, favoriteController.getAll);
router.post('/:productId', authenticate, favoriteController.add);
router.delete('/:productId', authenticate, favoriteController.remove);

module.exports = router;
