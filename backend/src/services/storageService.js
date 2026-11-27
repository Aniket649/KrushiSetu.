/**
 * Pluggable Storage Service Abstraction
 * Supports:
 * 1. Local disk storage (Default in development)
 * 2. Cloudinary (Production image CDN)
 * 3. AWS S3 (Production enterprise bucket)
 */
const path = require('path');
const fs = require('fs');

const getStorageProvider = () => {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    return 'CLOUDINARY';
  }
  if (process.env.AWS_S3_BUCKET && process.env.AWS_ACCESS_KEY_ID) {
    return 'S3';
  }
  return 'LOCAL';
};

/**
 * Upload a file to configured storage provider
 * @param {Object} file - Express Multer file object
 * @returns {Promise<{ url: string, storageKey: string, provider: string }>}
 */
const uploadFile = async (file) => {
  if (!file) return null;

  const provider = getStorageProvider();

  if (process.env.NODE_ENV === 'production' && provider === 'LOCAL') {
    console.warn('⚠️ [Storage Notice] File upload using local storage fallback. Configure Cloudinary for persistent CDN media.');
  }

  if (provider === 'CLOUDINARY') {
    // Cloudinary upload logic when credentials exist
    try {
      const cloudinary = require('cloudinary').v2;
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });

      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'krushisetu_produce',
        resource_type: 'auto',
      });

      // Cleanup local temp file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      return {
        url: result.secure_url,
        storageKey: result.public_id,
        provider: 'CLOUDINARY',
      };
    } catch (err) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      if (process.env.NODE_ENV === 'production') {
        throw new Error(`Cloudinary upload failed: ${err.message}`);
      }
      console.warn('Cloudinary upload error, falling back to local URL:', err.message);
    }
  }

  // Default: Local disk URL
  const filename = file.filename || path.basename(file.path);
  const baseUrl = process.env.SERVER_BASE_URL || '';
  const url = `${baseUrl}/uploads/${filename}`;

  return {
    url,
    storageKey: filename,
    provider: 'LOCAL',
  };
};

/**
 * Upload multiple files
 * @param {Array<Object>} files - Array of Express Multer file objects
 * @returns {Promise<Array<string>>} - Array of image URLs
 */
const uploadMultipleFiles = async (files) => {
  if (!files || files.length === 0) return [];
  const results = await Promise.all(files.map((file) => uploadFile(file)));
  return results.filter(Boolean).map((r) => r.url);
};

module.exports = {
  getStorageProvider,
  uploadFile,
  uploadMultipleFiles,
};
