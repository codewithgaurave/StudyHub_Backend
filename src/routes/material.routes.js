const express = require('express');
const {
  getMaterials,
  getMaterialById,
  streamMaterialFile,
  recordDownload,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  toggleApproval,
} = require('../controllers/material.controller');
const { protect, optionalAuth } = require('../middlewares/auth.middleware');
const { requireStaff } = require('../middlewares/admin.middleware');
const { uploadMaterialFiles } = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validation.middleware');
const { createMaterialValidator } = require('../validators/material.validator');

const router = express.Router();

// Public / Optional Auth Routes
router.get('/', optionalAuth, getMaterials);
router.get('/:id', optionalAuth, getMaterialById);
router.get('/:id/view', streamMaterialFile); // Stream PDF for Screen 13
router.post('/:id/download', optionalAuth, recordDownload); // Download handler

// Upload & Protected Routes
router.post(
  '/',
  protect,
  uploadMaterialFiles,
  createMaterialValidator,
  validate,
  createMaterial
);
router.put('/:id', protect, requireStaff, uploadMaterialFiles, updateMaterial);
router.delete('/:id', protect, requireStaff, deleteMaterial);
router.patch('/:id/approve', protect, requireStaff, toggleApproval);

module.exports = router;
