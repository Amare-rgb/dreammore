// backend/src/controllers/attendanceController.js
const prisma = require('../lib/prisma');

// Mark attendance for an event
async function markAttendance(req, res, next) {
  try {
    const { eventId } = req.params;
    const { signature } = req.body;
    const userId = req.user.id;

    if (!signature) {
      return res.status(400).json({
        error: 'Signature is required',
      });
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!event.isActive) {
      return res.status(400).json({ error: 'Event is not active' });
    }

    // Check if user is enrolled
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    if (!enrollment) {
      return res.status(403).json({
        error: 'You are not enrolled in this event',
      });
    }

    // Check if already marked attendance today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingAttendance = await prisma.attendance.findFirst({
      where: {
        userId,
        eventId,
        attendanceDate: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    if (existingAttendance) {
      return res.status(400).json({
        error: 'You have already marked attendance for today',
      });
    }

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    const attendance = await prisma.attendance.create({
      data: {
        userId,
        eventId,
        name: user.name,
        job: user.job,
        phone: user.phone,
        email: user.email,
        signature,
        attendanceDate: new Date(),
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance,
    });
  } catch (err) {
    next(err);
  }
}

// Get user's attendance history
async function getUserAttendance(req, res, next) {
  try {
    const userId = req.user.id;

    const attendances = await prisma.attendance.findMany({
      where: { userId },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            description: true,
            date: true,
          },
        },
      },
      orderBy: { attendanceDate: 'desc' },
    });

    res.json({ attendances });
  } catch (err) {
    next(err);
  }
}

// Get attendance for a specific event
async function getEventAttendance(req, res, next) {
  try {
    const { eventId } = req.params;

    const attendances = await prisma.attendance.findMany({
      where: { eventId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            studentId: true,
          },
        },
      },
      orderBy: { attendanceDate: 'desc' },
    });

    res.json({ attendances });
  } catch (err) {
    next(err);
  }
}

// Check if user can mark attendance
async function checkAttendanceStatus(req, res, next) {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    if (!enrollment) {
      return res.json({
        canMark: false,
        reason: 'You are not enrolled in this event',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingAttendance = await prisma.attendance.findFirst({
      where: {
        userId,
        eventId,
        attendanceDate: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    res.json({
      canMark: !existingAttendance,
      alreadyMarked: !!existingAttendance,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  markAttendance,
  getUserAttendance,
  getEventAttendance,
  checkAttendanceStatus,
};