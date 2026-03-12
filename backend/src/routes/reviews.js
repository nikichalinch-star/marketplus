const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

// DELETE /api/reviews/:id
router.delete('/:id', authenticate, reviewController.delete);

module.exports = router;
