const express = require('express');
const { protect } = require('../middleware/auth');
const { getUsage } = require('../controllers/usageController');

const router = express.Router();
router.use(protect);

router.get('/', getUsage);

module.exports = router;
