// backend/src/routes/eventRoutes.js
const express = require('express');
const {
  listEvents,
  myEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRoster,
  enroll,
} = require('../controllers/eventController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// Public/shared (any logged-in user)
router.get('/', listEvents);
router.get('/mine', myEvents);
router.get('/:id', getEvent);
router.post('/:id/enroll', enroll);

// Admin only
router.post('/', requireAdmin, createEvent);
router.patch('/:id', requireAdmin, updateEvent);
router.delete('/:id', requireAdmin, deleteEvent);
router.get('/:id/roster', requireAdmin, getEventRoster);

module.exports = router;