// backend/src/routes/dailyAttendanceRoutes.js
const express = require('express');
const {
  getTodaySession,
  markDailyAttendance,
  getUserDailyAttendance,
  getDailyAttendanceByDate,
} = require('../controllers/dailyAttendanceController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// Get today's session
router.get('/session/today', getTodaySession);

// Mark daily attendance (check-in)
router.post('/mark', markDailyAttendance);

// Get user's attendance history
router.get('/history', getUserDailyAttendance);

// Admin routes
router.get('/admin/all', requireAdmin, getDailyAttendanceByDate);

module.exports = router;