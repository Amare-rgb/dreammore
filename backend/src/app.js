// backend/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

// Route imports
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const adminRoutes = require('./routes/adminRoutes');
const commentRoutes = require('./routes/commentRoutes');
const dailyAttendanceRoutes = require('./routes/dailyAttendanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');

// Middleware imports
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Debug: Check if routes are imported correctly
console.log('✅ authRoutes:', typeof authRoutes);
console.log('✅ eventRoutes:', typeof eventRoutes);
console.log('✅ attendanceRoutes:', typeof attendanceRoutes);
console.log('✅ certificateRoutes:', typeof certificateRoutes);
console.log('✅ adminRoutes:', typeof adminRoutes);
console.log('✅ commentRoutes:', typeof commentRoutes);
console.log('✅ dailyAttendanceRoutes:', typeof dailyAttendanceRoutes);
console.log('✅ leaveRoutes:', typeof leaveRoutes);
console.log('✅ errorHandler:', typeof errorHandler);
console.log('✅ notFoundHandler:', typeof notFoundHandler);

const app = express();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'DreamMore Attendance API',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to DreamMore Attendance API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      events: '/api/events',
      attendance: '/api/attendance',
      dailyAttendance: '/api/daily-attendance',
      leave: '/api/leave',
      certificates: '/api/certificates',
      admin: '/api/admin',
      comments: '/api/comments',
      health: '/health',
    },
  });
});

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../../uploads');
const leaveUploadDir = path.join(uploadDir, 'leave');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📁 Created uploads directory');
}
if (!fs.existsSync(leaveUploadDir)) {
  fs.mkdirSync(leaveUploadDir, { recursive: true });
  console.log('📁 Created leave uploads directory');
}

// Serve uploaded files
app.use('/uploads', express.static(uploadDir));

// API Routes - Register one by one to find the error
try {
  console.log('📌 Registering /api/auth...');
  app.use('/api/auth', authRoutes);
  console.log('✅ /api/auth registered');

  console.log('📌 Registering /api/events...');
  app.use('/api/events', eventRoutes);
  console.log('✅ /api/events registered');

  console.log('📌 Registering /api/attendance...');
  app.use('/api/attendance', attendanceRoutes);
  console.log('✅ /api/attendance registered');

  console.log('📌 Registering /api/daily-attendance...');
  app.use('/api/daily-attendance', dailyAttendanceRoutes);
  console.log('✅ /api/daily-attendance registered');

  console.log('📌 Registering /api/leave...');
  app.use('/api/leave', leaveRoutes);
  console.log('✅ /api/leave registered');

  console.log('📌 Registering /api/certificates...');
  app.use('/api/certificates', certificateRoutes);
  console.log('✅ /api/certificates registered');

  console.log('📌 Registering /api/admin...');
  app.use('/api/admin', adminRoutes);
  console.log('✅ /api/admin registered');

  console.log('📌 Registering /api/comments...');
  app.use('/api/comments', commentRoutes);
  console.log('✅ /api/comments registered');
} catch (error) {
  console.error('❌ Error registering routes:', error);
  process.exit(1);
}

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;