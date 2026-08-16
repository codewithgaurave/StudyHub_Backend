const path = require('path');
const fs = require('fs');
const Material = require('../models/Material');
const Subject = require('../models/Subject');
const Download = require('../models/Download');
const Bookmark = require('../models/Bookmark');
const { sendResponse, sendError } = require('../utils/response');
const { getPagination, formatPagination } = require('../utils/pagination');
const { formatBytes, deleteLocalFile } = require('../utils/fileHelper');
const { logActivity } = require('../utils/activityLogger');
const { ROLES } = require('../utils/constants');

/**
 * @desc   Get materials with comprehensive filtering & pagination (Screens 11, 12)
 * @route  GET /api/v1/materials
 * @access Public
 */
const getMaterials = async (req, res, next) => {
  try {
    const {
      collegeId,
      courseId,
      yearId,
      semesterId,
      subjectId,
      materialType,
      examType,
      examYear,
      isFeatured,
      isApproved,
      search,
      sort,
    } = req.query;

    const { page, limit, skip } = getPagination(req.query);

    // Build filter
    const filter = { isActive: true };

    // Default only show approved materials for public/students
    const isStaff = req.user && [ROLES.ADMIN, ROLES.CONTENT_MANAGER].includes(req.user.role);
    if (!isStaff) {
      filter.isApproved = true;
    } else if (isApproved !== undefined) {
      filter.isApproved = isApproved === 'true';
    }

    if (collegeId) filter.$or = [{ collegeId }, { collegeId: null }];
    if (courseId) filter.courseId = courseId;
    if (yearId) filter.yearId = yearId;
    if (semesterId) filter.semesterId = semesterId;
    if (subjectId) filter.subjectId = subjectId;
    if (materialType) filter.materialType = materialType;
    if (examType && examType !== 'All') filter.examType = examType;
    if (examYear) filter.examYear = Number(examYear);
    if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';

    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') },
        { author: new RegExp(search, 'i') },
      ];
    }

    // Build sort
    let sortQuery = { createdAt: -1 };
    if (sort === 'popular' || sort === 'downloads') {
      sortQuery = { downloadCount: -1, viewCount: -1 };
    } else if (sort === 'rating') {
      sortQuery = { rating: -1 };
    } else if (sort === 'year') {
      sortQuery = { examYear: -1, createdAt: -1 };
    }

    const [materials, total] = await Promise.all([
      Material.find(filter)
        .populate('subjectId', 'name code department rating')
        .populate('collegeId', 'name shortName logo')
        .populate('courseId', 'name shortName')
        .populate('uploadedBy', 'name role')
        .sort(sortQuery)
        .skip(skip)
        .limit(limit),
      Material.countDocuments(filter),
    ]);

    return sendResponse(res, 200, {
      success: true,
      message: 'Materials fetched successfully',
      data: materials,
      pagination: formatPagination(total, page, limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single material by ID (Screen 13 - PDF Viewer metadata)
 * @route  GET /api/v1/materials/:id
 * @access Public
 */
const getMaterialById = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id)
      .populate('subjectId', 'name code department rating teacherName')
      .populate('collegeId', 'name shortName logo university')
      .populate('courseId', 'name shortName')
      .populate('yearId', 'name yearNumber')
      .populate('semesterId', 'name semesterNumber')
      .populate('uploadedBy', 'name role');

    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    // Increment viewCount asynchronously
    material.viewCount += 1;
    await material.save();

    // Log Activity for Big Data Analytics
    logActivity({
      userId: req.user ? req.user._id : null,
      action: 'VIEW_MATERIAL',
      materialId: material._id,
      subjectId: material.subjectId ? material.subjectId._id : null,
      collegeId: material.collegeId ? material.collegeId._id : null,
      courseId: material.courseId ? material.courseId._id : null,
      req,
      metadata: { title: material.title, materialType: material.materialType },
    });

    // Check if bookmarked by logged-in user
    let isBookmarked = false;
    if (req.user) {
      const bookmark = await Bookmark.findOne({
        userId: req.user._id,
        materialId: material._id,
      });
      isBookmarked = !!bookmark;
    }

    return sendResponse(res, 200, {
      success: true,
      message: 'Material retrieved successfully',
      data: {
        ...material.toObject(),
        isBookmarked,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Stream or download PDF file for in-app reader (Screen 13)
 * @route  GET /api/v1/materials/:id/view
 * @access Public
 */
const streamMaterialFile = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    const cleanPath = material.fileUrl.startsWith('/')
      ? material.fileUrl.substring(1)
      : material.fileUrl;
    const filePath = path.join(process.cwd(), cleanPath);

    if (!fs.existsSync(filePath)) {
      return sendError(res, 404, {
        message: 'File does not exist on local storage.',
      });
    }

    // Set appropriate content headers
    const stat = fs.statSync(filePath);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Length': stat.size,
      'Content-Disposition': `inline; filename="${encodeURIComponent(material.fileName || 'material.pdf')}"`,
    });

    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Record a download & increment counters (Screen 14)
 * @route  POST /api/v1/materials/:id/download
 * @access Private (or Public with optional user)
 */
const recordDownload = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    // Increment material download count & subject download count
    material.downloadCount += 1;
    await material.save();

    await Subject.findByIdAndUpdate(material.subjectId, {
      $inc: { downloadsCount: 1 },
    });

    // If authenticated user, record in downloads history
    let downloadRecord = null;
    if (req.user) {
      downloadRecord = await Download.create({
        userId: req.user._id,
        materialId: material._id,
        fileUrl: material.fileUrl,
        fileName: material.fileName,
        fileSize: material.fileSize,
        fileSizeBytes: material.fileSizeBytes,
      });

      // Update user storage footprint
      req.user.savedStorageBytes += material.fileSizeBytes || 0;
      await req.user.save();
    }

    // Log Activity for Big Data Analytics
    logActivity({
      userId: req.user ? req.user._id : null,
      action: 'DOWNLOAD_MATERIAL',
      materialId: material._id,
      subjectId: material.subjectId,
      collegeId: material.collegeId,
      courseId: material.courseId,
      yearId: material.yearId,
      semesterId: material.semesterId,
      req,
      metadata: {
        title: material.title,
        fileName: material.fileName,
        fileSize: material.fileSize,
        materialType: material.materialType,
      },
    });

    return sendResponse(res, 200, {
      success: true,
      message: 'Download registered successfully',
      data: {
        fileUrl: material.fileUrl,
        fileName: material.fileName,
        downloadCount: material.downloadCount,
        downloadRecord,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Upload Material with PDF & Thumbnail (Admin / Student / Staff)
 * @route  POST /api/v1/materials
 * @access Private
 */
const createMaterial = async (req, res, next) => {
  try {
    if (!req.files || !req.files.file || req.files.file.length === 0) {
      return sendError(res, 400, {
        message: 'Please select a document/PDF file to upload.',
      });
    }

    const uploadedPdf = req.files.file[0];
    const uploadedThumb = req.files.thumbnail ? req.files.thumbnail[0] : null;

    const {
      title,
      description,
      materialType,
      collegeId,
      courseId,
      yearId,
      semesterId,
      subjectId,
      author,
      publisher,
      examYear,
      examType,
      tags,
      pageCount,
      rating,
    } = req.body;

    const fileUrl = `/uploads/materials/${uploadedPdf.filename}`;
    const thumbnailUrl = uploadedThumb
      ? `/uploads/thumbnails/${uploadedThumb.filename}`
      : '/uploads/thumbnails/default_pdf_cover.png';

    const isStaff = [ROLES.ADMIN, ROLES.CONTENT_MANAGER].includes(req.user.role);

    const material = await Material.create({
      title,
      description: description || '',
      materialType,
      collegeId: collegeId || null,
      courseId,
      yearId,
      semesterId,
      subjectId,
      fileUrl,
      fileName: uploadedPdf.originalname,
      fileSize: formatBytes(uploadedPdf.size),
      fileSizeBytes: uploadedPdf.size,
      fileType: path.extname(uploadedPdf.originalname).replace('.', '').toUpperCase(),
      thumbnailUrl,
      author: author || req.user.name,
      publisher: publisher || '',
      examYear: examYear ? Number(examYear) : new Date().getFullYear(),
      examType: examType || 'End Sem',
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
      pageCount: pageCount ? Number(pageCount) : 1,
      rating: rating ? Number(rating) : 4.5,
      isApproved: isStaff, // Auto-approve if uploaded by admin/staff, pending if uploaded by student
      uploadedBy: req.user._id,
    });

    // Update subject materialsCount
    await Subject.findByIdAndUpdate(subjectId, {
      $inc: { materialsCount: 1 },
    });

    return sendResponse(res, 201, {
      success: true,
      message: isStaff
        ? 'Material uploaded and published successfully'
        : 'Material submitted for review. It will be live once approved.',
      data: material,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update Material metadata
 * @route  PUT /api/v1/materials/:id
 * @access Private (Admin / Content Manager / Owner)
 */
const updateMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    const updateData = { ...req.body };

    if (req.files) {
      if (req.files.file && req.files.file[0]) {
        deleteLocalFile(material.fileUrl);
        updateData.fileUrl = `/uploads/materials/${req.files.file[0].filename}`;
        updateData.fileName = req.files.file[0].originalname;
        updateData.fileSize = formatBytes(req.files.file[0].size);
        updateData.fileSizeBytes = req.files.file[0].size;
      }
      if (req.files.thumbnail && req.files.thumbnail[0]) {
        deleteLocalFile(material.thumbnailUrl);
        updateData.thumbnailUrl = `/uploads/thumbnails/${req.files.thumbnail[0].filename}`;
      }
    }

    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map((t) => t.trim());
    }

    const updated = await Material.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    return sendResponse(res, 200, {
      success: true,
      message: 'Material updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete Material
 * @route  DELETE /api/v1/materials/:id
 * @access Private (Admin / Content Manager)
 */
const deleteMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    // Delete local files
    deleteLocalFile(material.fileUrl);
    deleteLocalFile(material.thumbnailUrl);

    await Material.findByIdAndDelete(req.params.id);

    // Decrement subject materialsCount
    await Subject.findByIdAndUpdate(material.subjectId, {
      $inc: { materialsCount: -1 },
    });

    return sendResponse(res, 200, {
      success: true,
      message: 'Material deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Toggle approval status of material (Admin/Staff)
 * @route  PATCH /api/v1/materials/:id/approve
 * @access Private (Admin / Content Manager)
 */
const toggleApproval = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return sendError(res, 404, { message: 'Material not found' });
    }

    material.isApproved = !material.isApproved;
    await material.save();

    return sendResponse(res, 200, {
      success: true,
      message: `Material is now ${material.isApproved ? 'Approved' : 'Unapproved'}`,
      data: material,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMaterials,
  getMaterialById,
  streamMaterialFile,
  recordDownload,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  toggleApproval,
};
