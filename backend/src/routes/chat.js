const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');

router.get('/messages', authenticate, chatController.getMessages);
router.get('/conversations', authenticate, requireAdmin, chatController.getConversations);

module.exports = router;
