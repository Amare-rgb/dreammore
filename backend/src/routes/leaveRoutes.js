// backend/src/routes/leaveRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const {
  createLeaveRequest,
  getUserLeaveRequests,
  getAllLeaveRequests,
  updateLeaveRequestStatus,
} = require('../controllers/leaveController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads/leave');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '');
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('Only JPG/PNG/WEBP images or PDF files are allowed.'));
  }
  cb(null, true);
}

const upload = multer({ 
  storage, 
  fileFilter, 
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// All routes require authentication
router.use(requireAuth);

// User routes
router.get('/mine', getUserLeaveRequests);
router.post('/', upload.single('attachment'), createLeaveRequest);

// Admin routes
router.get('/all', requireAdmin, getAllLeaveRequests);
router.patch('/:id/status', requireAdmin, updateLeaveRequestStatus);

module.exports = router;