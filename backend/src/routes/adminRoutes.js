// backend/src/routes/adminRoutes.js
const express = require('express');
const {
  dashboardStats,
  listUsers,
  upsertTodaySession,
  getAttendanceSession,
  createAttendanceSession,
  manualOverrideAttendance,
  exportAttendanceReport,
} = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and admin role
router.use(requireAuth, requireAdmin);

// Dashboard
router.get('/stats', dashboardStats);
router.get('/users', listUsers);

// Daily session
router.post('/daily-session/today', upsertTodaySession);

// Attendance session management
router.get('/session/live-records', getAttendanceSession);
router.post('/session/create', createAttendanceSession);
router.patch('/attendance/manual-override', manualOverrideAttendance);
router.get('/session/export-report', exportAttendanceReport);

module.exports = router;