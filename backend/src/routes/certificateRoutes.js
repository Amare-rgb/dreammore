// backend/src/routes/certificateRoutes.js
const express = require('express');
const {
  getUserCertificates,
  getAllCertificates,
  issueCertificate,
  verifyCertificate,
} = require('../controllers/certificateController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public route - verify certificate (no auth required)
router.get('/verify/:certificateCode', verifyCertificate);

// All routes below require authentication
router.use(requireAuth);

// User routes
router.get('/mine', getUserCertificates);

// Admin only routes
router.get('/all', requireAdmin, getAllCertificates);
router.post('/issue', requireAdmin, issueCertificate);

module.exports = router;