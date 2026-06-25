// backend/src/controllers/leaveController.js
const prisma = require('../lib/prisma');

// Create leave request
async function createLeaveRequest(req, res, next) {
  try {
    const { dateFrom, dateTo, reason, attachmentUrl, attachmentName, attachmentType } = req.body;
    const userId = req.user.id;

    if (!dateFrom || !dateTo || !reason) {
      return res.status(400).json({
        error: 'Date from, date to, and reason are required',
      });
    }

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        userId,
        dateFrom: new Date(dateFrom),
        dateTo: new Date(dateTo),
        reason,
        status: 'PENDING',
        attachmentUrl,
        attachmentName,
        attachmentType,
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
      message: 'Leave request created successfully',
      leaveRequest,
    });
  } catch (err) {
    next(err);
  }
}

// Get user's leave requests
async function getUserLeaveRequests(req, res, next) {
  try {
    const userId = req.user.id;

    const leaveRequests = await prisma.leaveRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ leaveRequests });
  } catch (err) {
    next(err);
  }
}

// Get all leave requests (admin only)
async function getAllLeaveRequests(req, res, next) {
  try {
    const { status } = req.query;

    const where = status ? { status } : {};

    const leaveRequests = await prisma.leaveRequest.findMany({
      where,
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
      orderBy: { createdAt: 'desc' },
    });

    res.json({ leaveRequests });
  } catch (err) {
    next(err);
  }
}

// Update leave request status (admin only)
async function updateLeaveRequestStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({
        error: 'Status must be APPROVED or REJECTED',
      });
    }

    const leaveRequest = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status,
        updatedAt: new Date(),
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

    res.json({
      message: `Leave request ${status.toLowerCase()} successfully`,
      leaveRequest,
    });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Leave request not found' });
    }
    next(err);
  }
}

module.exports = {
  createLeaveRequest,
  getUserLeaveRequests,
  getAllLeaveRequests,
  updateLeaveRequestStatus,
};