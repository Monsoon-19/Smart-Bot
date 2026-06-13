const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getConversations, createConversation, updateConversation,
  deleteConversation, restoreConversation, permanentDeleteConversation,
  deleteAllConversations,
} = require('../controllers/conversationController');

const router = express.Router();

router.use(protect);

router.get('/', getConversations);
router.post('/', createConversation);
router.delete('/all', deleteAllConversations);
router.put('/:id', updateConversation);
router.delete('/:id', deleteConversation);
router.post('/:id/restore', restoreConversation);
router.delete('/:id/permanent', permanentDeleteConversation);

module.exports = router;
