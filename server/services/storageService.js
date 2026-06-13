const fs = require('fs');
const path = require('path');

/**
 * Storage Abstraction Layer
 *
 * All file operations go through this service.
 * Default provider: Local Storage (server/uploads/)
 *
 * Future providers (plug in without changing controllers):
 *   - AWS S3
 *   - Cloudinary
 *
 * To add a new provider:
 *   1. Implement { upload, deleteFile, getUrl } methods
 *   2. Switch based on STORAGE_PROVIDER env var
 */

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// ─── Local Storage Provider ─────────────────────────────────

const localProvider = {
  /**
   * Get the URL for an uploaded file
   * @param {string} filename - The stored filename
   * @returns {string} Public URL
   */
  getUrl(filename) {
    const baseUrl = process.env.CLIENT_URL ? process.env.CLIENT_URL.replace(/:\d+$/, `:${process.env.PORT || 5000}`) : `http://localhost:${process.env.PORT || 5000}`;
    return `${baseUrl}/uploads/${filename}`;
  },

  /**
   * Upload is handled by Multer middleware; this returns metadata
   * @param {Object} file - Multer file object
   * @param {string} folder - Subfolder (unused in local, used in S3)
   * @returns {Object} { filename, url, size, mimetype }
   */
  async upload(file, folder = '') {
    return {
      filename: file.filename,
      url: this.getUrl(file.filename),
      size: file.size,
      mimetype: file.mimetype,
      originalName: file.originalname,
    };
  },

  /**
   * Delete a file from local storage
   * @param {string} filename - The stored filename
   */
  async deleteFile(filename) {
    const filePath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  },
};

// ─── Provider Selection ──────────────────────────────────────

const getProvider = () => {
  const provider = process.env.STORAGE_PROVIDER || 'local';

  switch (provider) {
    case 'local':
      return localProvider;

    case 's3':
      throw new Error('S3 storage provider is not yet implemented');

    case 'cloudinary':
      throw new Error('Cloudinary storage provider is not yet implemented');

    default:
      return localProvider;
  }
};

module.exports = {
  upload: (file, folder) => getProvider().upload(file, folder),
  deleteFile: (filename) => getProvider().deleteFile(filename),
  getUrl: (filename) => getProvider().getUrl(filename),
};
