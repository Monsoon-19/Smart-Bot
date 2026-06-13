const express = require('express');
const { protect } = require('../middleware/auth');
const { uploadImage, uploadDocument } = require('../middleware/upload');
const { uploadImageHandler, uploadDocumentHandler } = require('../controllers/uploadController');

const router = express.Router();
router.use(protect);

router.post('/image', (req, res, next) => {
  uploadImage(req, res, (err) => {
    if (err) return next(err);
    next();
  });
}, uploadImageHandler);

router.post('/document', (req, res, next) => {
  uploadDocument(req, res, (err) => {
    if (err) return next(err);
    next();
  });
}, uploadDocumentHandler);

module.exports = router;
