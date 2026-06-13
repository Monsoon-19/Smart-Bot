const express = require('express');
const { protect } = require('../middleware/auth');
const { createShare, getSharedChat, deleteShare } = require('../controllers/shareController');

const router = express.Router();

router.post('/:conversationId', protect, createShare);
router.get('/:shareId', getSharedChat); // Public - no auth
router.delete('/:shareId', protect, deleteShare);

module.exports = router;
