// backend/src/controllers/adminController.js
const prisma = require('../lib/prisma');
const { generate4DigitOtp } = require('../utils/otp');
const { startOfUtcDay } = require('../utils/date');

// Get admin dashboard statistics
async function dashboardStats(req, res, next) {
  try {
    const [totalUsers, totalEvents, activeEvents, totalAttendances, totalCertificates] =
      await Promise.all([
        prisma.user.count({ where: { role: 'USER' } }),
        prisma.event.count(),
        prisma.event.count({ where: { isActive: true } }),
        prisma.attendance.count(),
        prisma.certificate.count(),
      ]);

    const recentAttendances = await prisma.attendance.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { 
        event: { select: { title: true } },
        user: { select: { name: true } }
      },
    });

    res.json({
      stats: { 
        totalUsers, 
        totalEvents, 
        activeEvents, 
        totalAttendances, 
        totalCertificates 
      },
      recentAttendances: recentAttendances.map(a => ({
        id: a.id,
        name: a.user.name,
        attendanceDate: a.attendanceDate,
        event: { title: a.event.title }
      })),
    });
  } catch (err) {
    next(err);
  }
}

// List all users with their statistics
async function listUsers(req, res, next) {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'USER' },
      select: {
        id: true,
        name: true,
        job: true,
        phone: true,
        email: true,
        studentId: true,
        createdAt: true,
        _count: { 
          select: { 
            enrollments: true, 
            attendances: true, 
            certificates: true,
            attendanceRecords: true,
            leaveRequests: true,
          } 
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

// Create or update today's daily session
async function upsertTodaySession(req, res, next) {
  try {
    const { generate4DigitOtp } = require('../utils/otp');
    const { startOfUtcDay } = require('../utils/date');

    const now = new Date();
    const date = startOfUtcDay(now);

    const startsAt = now;
    const endsAt = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    const lateAfter = new Date(now.getTime() + 15 * 60 * 1000);

    const otpCode = generate4DigitOtp();
    const qrPayload = otpCode;

    const session = await prisma.dailySession.upsert({
      where: { date },
      update: { 
        otpCode, 
        qrPayload, 
        startsAt, 
        endsAt, 
        lateAfter, 
        isActive: true 
      },
      create: { 
        date, 
        otpCode, 
        qrPayload, 
        startsAt, 
        endsAt, 
        lateAfter, 
        isActive: true 
      },
    });

    res.json({ session });
  } catch (err) {
    next(err);
  }
}

// Get attendance session with records
async function getAttendanceSession(req, res, next) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const session = await prisma.attendanceSession.findFirst({
      where: {
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
        isActive: true,
      },
      include: {
        records: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                email: true,
                studentId: true,
                phone: true,
                job: true,
              },
            },
          },
          orderBy: {
            timestamp: 'desc',
          },
        },
      },
    });

    const totalStudents = await prisma.user.count({
      where: { role: 'USER' },
    });

    res.json({
      session,
      records: session?.records || [],
      totalStudents,
      checkedIn: session?.records?.length || 0,
    });
  } catch (err) {
    next(err);
  }
}

// Create attendance session
async function createAttendanceSession(req, res, next) {
  try {
    const { latitude, longitude, allowedIp, radiusMeters } = req.body;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if session exists
    const existingSession = await prisma.attendanceSession.findFirst({
      where: {
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
        isActive: true,
      },
    });

    if (existingSession) {
      return res.status(400).json({
        error: 'An active session already exists for today.',
        session: existingSession,
      });
    }

    const session = await prisma.attendanceSession.create({
      data: {
        date: today,
        allowedIp: allowedIp || '196.188.12.34',
        latitude: latitude || 12.6032,
        longitude: longitude || 37.4512,
        radiusMeters: radiusMeters || 50,
        isActive: true,
      },
    });

    res.status(201).json({
      message: 'Attendance session created successfully',
      session,
    });
  } catch (err) {
    next(err);
  }
}

// Manual override for attendance
async function manualOverrideAttendance(req, res, next) {
  try {
    const { recordId, status, notes } = req.body;

    if (!recordId || !status) {
      return res.status(400).json({
        error: 'Record ID and status are required.',
      });
    }

    const validStatuses = ['PRESENT', 'ABSENT', 'LATE'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status. Must be PRESENT, ABSENT, or LATE.',
      });
    }

    const record = await prisma.attendanceRecord.findUnique({
      where: { id: recordId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!record) {
      return res.status(404).json({
        error: 'Attendance record not found.',
      });
    }

    const updatedRecord = await prisma.attendanceRecord.update({
      where: { id: recordId },
      data: {
        status,
        markedBy: 'ADMIN_MANUAL',
        updatedAt: new Date(),
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            studentId: true,
          },
        },
      },
    });

    res.json({
      message: `Attendance status updated to ${status} successfully.`,
      record: updatedRecord,
    });
  } catch (err) {
    next(err);
  }
}

// Export attendance report
async function exportAttendanceReport(req, res, next) {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const session = await prisma.attendanceSession.findFirst({
      where: {
        date: {
          gte: targetDate,
          lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      include: {
        records: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                email: true,
                studentId: true,
                phone: true,
                job: true,
              },
            },
          },
          orderBy: {
            student: {
              name: 'asc',
            },
          },
        },
      },
    });

    if (!session) {
      return res.status(404).json({
        error: 'No session found for the specified date.',
      });
    }

    res.json({
      session,
      records: session.records,
      summary: {
        total: session.records.length,
        present: session.records.filter(r => r.status === 'PRESENT').length,
        late: session.records.filter(r => r.status === 'LATE').length,
        absent: session.records.filter(r => r.status === 'ABSENT').length,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  dashboardStats,
  listUsers,
  upsertTodaySession,
  getAttendanceSession,
  createAttendanceSession,
  manualOverrideAttendance,
  exportAttendanceReport,
};