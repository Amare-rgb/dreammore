// backend/src/middleware/auth.js
const { verifyToken } = require('../utils/jwt');
const prisma = require('../lib/prisma');

/**
 * Requires a valid Bearer token. Attaches the authenticated user
 * (without the password hash) to req.user.
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Missing or invalid authorization header.' });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    }

    // Check if decoded has id (using 'id' field instead of 'sub')
    if (!decoded || !decoded.id) {
      return res.status(401).json({ error: 'Invalid token payload.' });
    }

    const user = await prisma.user.findUnique({ 
      where: { id: decoded.id } 
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists.' });
    }

    req.user = {
      id: user.id,
      name: user.name,
      job: user.job,
      phone: user.phone,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Restricts a route to admins only. Must run after requireAuth.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };