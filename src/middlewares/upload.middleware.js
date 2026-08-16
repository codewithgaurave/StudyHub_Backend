const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDirs = [
  'uploads',
  'uploads/materials',
  'uploads/thumbnails',
  'uploads/profiles',
  'uploads/colleges',
  'uploads/banners',
];

uploadDirs.forEach((dir) => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

// Configure disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = 'uploads/materials';

    if (file.fieldname === 'thumbnail') {
      folder = 'uploads/thumbnails';
    } else if (file.fieldname === 'profileImage' || file.fieldname === 'avatar') {
      folder = 'uploads/profiles';
    } else if (file.fieldname === 'logo') {
      folder = 'uploads/colleges';
    } else if (file.fieldname === 'banner' || file.fieldname === 'bannerImage') {
      folder = 'uploads/banners';
    }

    cb(null, path.join(process.cwd(), folder));
  },
  filename: (req, file, cb) => {
    // Generate clean safe filename: fieldname-timestamp-random.ext
    const cleanName = path
      .parse(file.originalname)
      .name.replace(/[^a-zA-Z0-9]/g, '_')
      .toLowerCase();
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${cleanName}-${uniqueSuffix}${ext}`);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedDocTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.epub'];
  const allowedImageTypes = ['.jpg', '.jpeg', '.png', '.webp', '.svg'];

  const ext = path.extname(file.originalname).toLowerCase();

  if (file.fieldname === 'file' || file.fieldname === 'pdf') {
    if (allowedDocTypes.includes(ext) || allowedImageTypes.includes(ext)) {
      return cb(null, true);
    }
    return cb(
      new Error(`Unsupported document format. Allowed: ${allowedDocTypes.join(', ')}`),
      false
    );
  }

  if (['thumbnail', 'profileImage', 'avatar', 'logo', 'banner', 'bannerImage', 'icon'].includes(file.fieldname)) {
    if (allowedImageTypes.includes(ext)) {
      return cb(null, true);
    }
    return cb(
      new Error(`Unsupported image format. Allowed: ${allowedImageTypes.join(', ')}`),
      false
    );
  }

  // Default allow
  cb(null, true);
};

// Max size 50MB
const upload = multer({
  storage,
  limits: {
    fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 50) * 1024 * 1024,
  },
  fileFilter,
});

// Pre-configured upload helpers
const uploadMaterialFiles = upload.fields([
  { name: 'file', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

const uploadSingleFile = (fieldName) => upload.single(fieldName);

module.exports = {
  upload,
  uploadMaterialFiles,
  uploadSingleFile,
};
