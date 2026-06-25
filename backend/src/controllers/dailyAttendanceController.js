// backend/src/controllers/dailyAttendanceController.js
const prisma = require('../lib/prisma');
const { startOfUtcDay } = require('../utils/date');

// Get today's session status
async function getTodaySession(req, res, next) {
  try {
    const today = startOfUtcDay(new Date());

    const session = await prisma.dailySession.findUnique({
      where: { date: today },
      include: {
        attendances: {
          include: {
            user: {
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
        },
      },
    });

    if (!session) {
      return res.status(404).json({
        error: 'No active session found for today',
      });
    }

    res.json({ session });
  } catch (err) {
    next(err);
  }
}

// Mark daily attendance
async function markDailyAttendance(req, res, next) {
  try {
    const { otpCode, latitude, longitude, ipAddress } = req.body;
    const userId = req.user.id;

    const today = startOfUtcDay(new Date());

    const session = await prisma.dailySession.findUnique({
      where: { date: today },
    });

    if (!session) {
      return res.status(404).json({
        error: 'No active session found for today',
      });
    }

    if (!session.isActive) {
      return res.status(400).json({
        error: 'Session is not active',
      });
    }

    // Verify OTP
    if (otpCode !== session.otpCode) {
      return res.status(400).json({
        error: 'Invalid OTP code',
      });
    }

    const now = new Date();

    // Check if within time window
    if (now < session.startsAt) {
      return res.status(400).json({
        error: 'Session has not started yet',
      });
    }

    if (now > session.endsAt) {
      return res.status(400).json({
        error: 'Session has ended',
      });
    }

    // Check if already marked
    const existing = await prisma.dailyAttendance.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    if (existing) {
      return res.status(400).json({
        error: 'You have already marked attendance today',
      });
    }

    // Determine status (late or present)
    const status = now > session.lateAfter ? 'LATE' : 'PRESENT';

    const attendance = await prisma.dailyAttendance.create({
      data: {
        userId,
        sessionId: session.id,
        date: today,
        checkInAt: now,
        status,
        premiseMethod: 'GPS',
        premiseValue: `${latitude},${longitude}`,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        session: true,
      },
    });

    res.status(201).json({
      message: 'Daily attendance marked successfully',
      attendance,
    });
  } catch (err) {
    next(err);
  }
}

// Get user's daily attendance history
async function getUserDailyAttendance(req, res, next) {
  try {
    const userId = req.user.id;

    const attendances = await prisma.dailyAttendance.findMany({
      where: { userId },
      include: {
        session: true,
      },
      orderBy: { date: 'desc' },
    });

    res.json({ attendances });
  } catch (err) {
    next(err);
  }
}

// Admin: Get all daily attendance for a date
async function getDailyAttendanceByDate(req, res, next) {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = startOfUtcDay(targetDate);

    const attendances = await prisma.dailyAttendance.findMany({
      where: {
        date: {
          gte: startOfDay,
          lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            studentId: true,
            phone: true,
            job: true,
          },
        },
        session: true,
      },
      orderBy: {
        checkInAt: 'asc',
      },
    });

    res.json({ attendances });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTodaySession,
  markDailyAttendance,
  getUserDailyAttendance,
  getDailyAttendanceByDate,
};