const express = require('express');
const { protect } = require('../middleware/auth');
const { messageLimiter } = require('../middleware/rateLimiter');
const {
  getMessages, sendMessage, editMessage, regenerateFromMessage, deleteMessage,
} = require('../controllers/messageController');

const router = express.Router();

router.use(protect);

router.get('/:conversationId', getMessages);
router.post('/', messageLimiter, sendMessage);
router.put('/:id', editMessage);
router.post('/:id/regenerate', messageLimiter, regenerateFromMessage);
router.delete('/:id', deleteMessage);

module.exports = router;
