const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// TEST ROUTE - No authentication required
router.get('/ping', (req, res) => {
  console.log('✅ PING route hit!');
  res.json({
    message: 'Comment routes are working!',
    timestamp: new Date().toISOString()
  });
});

// GET /api/comments - Get approved comments for users
router.get('/', requireAuth, async (req, res) => { // ✅ FIXED: was '/comments'
  console.log('✅ GET /api/comments called');
  try {
    const comments = await prisma.comment.findMany({
      where: {
        status: 'APPROVED',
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// POST /api/comments - Create a new comment
router.post('/', requireAuth, async (req, res) => { // ✅ FIXED: was '/comments'
  console.log('✅ POST /api/comments called');
  console.log('User ID:', req.user?.id);
  try {
    const { content } = req.body;
    const userId = req.user.id;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment content is required' });
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        userId: userId,
        status: 'PENDING',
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

    res.status(201).json({ comment });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// GET /api/comments/admin - Get all comments for admin
router.get('/admin', requireAuth, requireAdmin, async (req, res) => { // ✅ FIXED: was '/admin/comments'
  console.log('✅ GET /api/comments/admin called');
  try {
    const comments = await prisma.comment.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ comments });
  } catch (error) {
    console.error('Error fetching admin comments:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// PUT /api/comments/admin/:id/approve - Approve a comment
router.put('/admin/:id/approve', requireAuth, requireAdmin, async (req, res) => { // ✅ FIXED: was '/admin/comments/:id/approve'
  console.log('✅ PUT /api/comments/admin/:id/approve called');
  try {
    const { id } = req.params;

    const existingComment = await prisma.comment.findUnique({
      where: { id }
    });

    if (!existingComment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const comment = await prisma.comment.update({
      where: { id },
      data: { status: 'APPROVED' },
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

    res.json({ comment });
  } catch (error) {
    console.error('Error approving comment:', error);
    res.status(500).json({ error: 'Failed to approve comment' });
  }
});

// PUT /api/comments/admin/:id/reject - Reject a comment
router.put('/admin/:id/reject', requireAuth, requireAdmin, async (req, res) => { // ✅ FIXED: was '/admin/comments/:id/reject'
  console.log('✅ PUT /api/comments/admin/:id/reject called');
  try {
    const { id } = req.params;

    const existingComment = await prisma.comment.findUnique({
      where: { id }
    });

    if (!existingComment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const comment = await prisma.comment.update({
      where: { id },
      data: { status: 'REJECTED' },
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

    res.json({ comment });
  } catch (error) {
    console.error('Error rejecting comment:', error);
    res.status(500).json({ error: 'Failed to reject comment' });
  }
});

module.exports = router;