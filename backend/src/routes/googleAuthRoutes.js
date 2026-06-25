const express = require('express');
const router = express.Router();
const { OAuth2Client } = require('google-auth-library');
const prisma = require('../lib/prisma');
const { signToken } = require('../utils/jwt');
const bcrypt = require('bcrypt');

// Initialize Google OAuth client
const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Google Login endpoint
router.post('/google-login', async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ error: 'No credential provided' });
    }

    // Verify the Google token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    
    if (!payload) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Check if user exists in database
    let user = await prisma.user.findUnique({
      where: { email: payload.email }
    });

    if (!user) {
      // Generate a random password for Google users
      const randomPassword = Math.random().toString(36).slice(-16);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      // Create new user
      user = await prisma.user.create({
        data: {
          name: payload.name,
          email: payload.email,
          job: 'Google User',
          phone: 'N/A',
          passwordHash: hashedPassword,
          role: 'USER',
          googleId: payload.sub,
          picture: payload.picture,
          emailVerified: payload.email_verified || false,
          isGoogleUser: true
        }
      });
    }

    // Generate JWT token
    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    });

    // Return user data and token
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        job: user.job,
        phone: user.phone,
        picture: user.picture || null
      }
    });

  } catch (error) {
    console.error('Google auth error:', error);
    res.status(401).json({ 
      error: 'Authentication failed',
      details: error.message 
    });
  }
});

// Google OAuth callback endpoint (for redirect flow)
router.get('/google-callback', async (req, res) => {
  const { code } = req.query;

  if (!code) {
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=no_code`);
  }

  try {
    // Exchange code for tokens
    const { tokens } = await client.getToken({
      code,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    });

    // Verify the token
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    
    if (!payload) {
      throw new Error('Invalid token payload');
    }

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { email: payload.email }
    });

    if (!user) {
      const randomPassword = Math.random().toString(36).slice(-16);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await prisma.user.create({
        data: {
          name: payload.name,
          email: payload.email,
          job: 'Google User',
          phone: 'N/A',
          passwordHash: hashedPassword,
          role: 'USER',
          googleId: payload.sub,
          picture: payload.picture,
          emailVerified: payload.email_verified || false,
          isGoogleUser: true
        }
      });
    }

    // Generate JWT
    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    });

    // Redirect to frontend with token
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(
      `${frontendUrl}/auth-callback?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`
    );

  } catch (error) {
    console.error('Google callback error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/login?error=auth_failed`);
  }
});

module.exports = router;