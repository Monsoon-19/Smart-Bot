const storageService = require('../services/storageService');

const uploadImageHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    const result = await storageService.upload(req.file, 'images');
    res.json({
      message: 'Image uploaded successfully',
      file: {
        name: result.originalName,
        type: result.mimetype,
        url: result.url,
        size: result.size,
      },
    });
  } catch (error) {
    next(error);
  }
};

const uploadDocumentHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No document file provided' });
    }
    const result = await storageService.upload(req.file, 'documents');
    res.json({
      message: 'Document uploaded successfully',
      file: {
        name: result.originalName,
        type: result.mimetype,
        url: result.url,
        size: result.size,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadImageHandler, uploadDocumentHandler };
