// auth.js
const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'sid';
const JWT_SECRET = process.env.JWT_SECRET || 'change-me'; // Change this in production
const MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

function issueSession(res, payload) {
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: MAX_AGE });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: MAX_AGE * 1000,
  });
}

function clearSession(res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax' });
}

function authMiddleware(req, _res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next();
  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch {
    // invalid or expired token
  }
  next();
}

module.exports = { issueSession, clearSession, authMiddleware };
