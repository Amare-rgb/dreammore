// backend/src/controllers/eventController.js
const prisma = require('../lib/prisma');

// List all events (alias for getEvents)
async function listEvents(req, res, next) {
  try {
    const events = await prisma.event.findMany({
      where: {
        isActive: true,
      },
      include: {
        _count: {
          select: {
            enrollments: true,
            attendances: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    res.json({ events });
  } catch (err) {
    next(err);
  }
}

// Get all events (admin can see all)
async function getEvents(req, res, next) {
  try {
    const events = await prisma.event.findMany({
      include: {
        _count: {
          select: {
            enrollments: true,
            attendances: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    res.json({ events });
  } catch (err) {
    next(err);
  }
}

// Get user's enrolled events
async function myEvents(req, res, next) {
  try {
    const userId = req.user.id;

    const enrollments = await prisma.enrollment.findMany({
      where: {
        userId: userId,
        status: 'ACTIVE',
      },
      include: {
        event: {
          include: {
            _count: {
              select: {
                attendances: true,
              },
            },
            createdBy: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        event: {
          date: 'desc',
        },
      },
    });

    const events = enrollments.map(e => ({
      ...e.event,
      enrollmentId: e.id,
      enrolledAt: e.appliedAt,
    }));

    res.json({ events });
  } catch (err) {
    next(err);
  }
}

// Get single event with details
async function getEvent(req, res, next) {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        enrollments: {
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
        attendances: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        certificates: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if current user is enrolled
    const userId = req.user.id;
    const isEnrolled = await prisma.enrollment.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId: id,
        },
      },
    });

    res.json({
      event,
      isEnrolled: !!isEnrolled,
    });
  } catch (err) {
    next(err);
  }
}

// Create event (admin only)
async function createEvent(req, res, next) {
  try {
    const { title, description, date, requiredAttendance } = req.body;

    if (!title || !description || !date) {
      return res.status(400).json({
        error: 'Title, description, and date are required.',
      });
    }

    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(date),
        requiredAttendance: requiredAttendance || 5,
        createdById: req.user.id,
        isActive: true,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Event created successfully',
      event,
    });
  } catch (err) {
    next(err);
  }
}

// Update event (admin only)
async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    const { title, description, date, requiredAttendance, isActive } = req.body;

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        title: title !== undefined ? title : event.title,
        description: description !== undefined ? description : event.description,
        date: date ? new Date(date) : event.date,
        requiredAttendance: requiredAttendance !== undefined ? requiredAttendance : event.requiredAttendance,
        isActive: isActive !== undefined ? isActive : event.isActive,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json({
      message: 'Event updated successfully',
      event: updatedEvent,
    });
  } catch (err) {
    next(err);
  }
}

// Delete event (admin only)
async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            enrollments: true,
            attendances: true,
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Delete all related records in a transaction
    await prisma.$transaction([
      prisma.certificate.deleteMany({ where: { eventId: id } }),
      prisma.attendance.deleteMany({ where: { eventId: id } }),
      prisma.enrollment.deleteMany({ where: { eventId: id } }),
      prisma.event.delete({ where: { id } }),
    ]);

    res.json({
      message: 'Event deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}

// Get event roster with attendance (admin only)
async function getEventRoster(req, res, next) {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        requiredAttendance: true,
        date: true,
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { eventId: id, status: 'ACTIVE' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            job: true,
            studentId: true,
          },
        },
      },
    });

    const attendances = await prisma.attendance.findMany({
      where: { eventId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const certificates = await prisma.certificate.findMany({
      where: { eventId: id },
      select: {
        userId: true,
      },
    });

    const certificateUserIds = new Set(certificates.map(c => c.userId));
    const attendanceCounts = attendances.reduce((acc, a) => {
      acc[a.userId] = (acc[a.userId] || 0) + 1;
      return acc;
    }, {});

    const roster = enrollments.map(enrollment => ({
      enrollmentId: enrollment.id,
      user: enrollment.user,
      attendanceCount: attendanceCounts[enrollment.userId] || 0,
      hasCertificate: certificateUserIds.has(enrollment.userId),
      eligibleForCertificate: (attendanceCounts[enrollment.userId] || 0) >= event.requiredAttendance,
    }));

    res.json({
      event,
      roster,
      attendances,
      totalEnrolled: enrollments.length,
      totalAttended: attendances.length,
    });
  } catch (err) {
    next(err);
  }
}

// Enroll user in event
async function enroll(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!event.isActive) {
      return res.status(400).json({ error: 'Event is not active' });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId,
        eventId: id,
        status: 'ACTIVE',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        event: {
          select: {
            id: true,
            title: true,
            date: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Successfully enrolled in event',
      enrollment,
    });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({
        error: 'You are already enrolled in this event',
      });
    }
    next(err);
  }
}

// Enroll user in event (admin version - can enroll any user)
async function enrollUser(req, res, next) {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'User ID is required',
      });
    }

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!event.isActive) {
      return res.status(400).json({ error: 'Event is not active' });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId,
        eventId: id,
        status: 'ACTIVE',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'User enrolled successfully',
      enrollment,
    });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({
        error: 'User is already enrolled in this event',
      });
    }
    next(err);
  }
}

module.exports = {
  listEvents,
  getEvents,
  myEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRoster,
  enroll,
  enrollUser,
};