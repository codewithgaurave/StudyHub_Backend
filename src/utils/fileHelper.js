const path = require('path');
const fs = require('fs');

/**
 * Format bytes to readable string (e.g. 2.4 MB)
 */
const formatBytes = (bytes, decimals = 1) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

/**
 * Build full file URL from relative upload path
 */
const getFileUrl = (req, relativePath) => {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  const cleanPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}${cleanPath}`;
};

/**
 * Delete a local file safely
 */
const deleteLocalFile = (relativePath) => {
  if (!relativePath) return;
  try {
    const cleanPath = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
    const fullPath = path.join(__dirname, '../../', cleanPath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error(`Error deleting file: ${relativePath}`, err);
  }
};

module.exports = {
  formatBytes,
  getFileUrl,
  deleteLocalFile,
};
