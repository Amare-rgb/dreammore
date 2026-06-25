// backend/src/routes/attendanceRoutes.js
const express = require('express');
const {
  markAttendance,
  getUserAttendance,
  getEventAttendance,
  checkAttendanceStatus,
} = require('../controllers/attendanceController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// User routes
router.get('/mine', getUserAttendance);
router.get('/event/:eventId', getEventAttendance);
router.get('/event/:eventId/status', checkAttendanceStatus);
router.post('/event/:eventId/mark', markAttendance);

// Admin routes
router.get('/admin/event/:eventId', requireAdmin, getEventAttendance);

module.exports = router;