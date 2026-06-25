// backend/src/controllers/certificateController.js
const prisma = require('../lib/prisma');
const crypto = require('crypto');

// Generate certificate code
function generateCertificateCode(eventId, userId) {
  const hash = crypto.createHash('sha256');
  hash.update(`${eventId}-${userId}-${Date.now()}`);
  return `CERT-${hash.digest('hex').substring(0, 8).toUpperCase()}`;
}

// Get user's certificates
async function getUserCertificates(req, res, next) {
  try {
    const userId = req.user.id;

    const certificates = await prisma.certificate.findMany({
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
      orderBy: { issuedAt: 'desc' },
    });

    res.json({ certificates });
  } catch (err) {
    next(err);
  }
}

// Get all certificates (admin only)
async function getAllCertificates(req, res, next) {
  try {
    const certificates = await prisma.certificate.findMany({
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
      orderBy: { issuedAt: 'desc' },
    });

    res.json({ certificates });
  } catch (err) {
    next(err);
  }
}

// Issue certificate for a user
async function issueCertificate(req, res, next) {
  try {
    const { eventId, userId } = req.body;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if certificate already exists
    const existing = await prisma.certificate.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    if (existing) {
      return res.status(400).json({
        error: 'Certificate already issued for this user and event',
      });
    }

    // Count attendances
    const attendanceCount = await prisma.attendance.count({
      where: {
        userId,
        eventId,
      },
    });

    if (attendanceCount < event.requiredAttendance) {
      return res.status(400).json({
        error: `User has only attended ${attendanceCount}/${event.requiredAttendance} required sessions`,
      });
    }

    const certificate = await prisma.certificate.create({
      data: {
        certificateCode: generateCertificateCode(eventId, userId),
        userId,
        eventId,
        attendedCount: attendanceCount,
        issuedAt: new Date(),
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
      message: 'Certificate issued successfully',
      certificate,
    });
  } catch (err) {
    next(err);
  }
}

// Verify certificate
async function verifyCertificate(req, res, next) {
  try {
    const { certificateCode } = req.params;

    const certificate = await prisma.certificate.findUnique({
      where: { certificateCode },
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

    if (!certificate) {
      return res.status(404).json({
        valid: false,
        error: 'Certificate not found',
      });
    }

    res.json({
      valid: true,
      certificate,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUserCertificates,
  getAllCertificates,
  issueCertificate,
  verifyCertificate,
};