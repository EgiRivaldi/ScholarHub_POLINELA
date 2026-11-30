const { errorResponse } = require('../utils/responseHelper');

// In-memory store for rate limiting login attempts
// Maps IP address -> { count: number, resetTime: number, lockUntil: number | null }
const loginAttempts = new Map();

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes tracking window
const LOCKOUT_MS = 60 * 1000; // 60 seconds (1 minute) lockout after hitting MAX_ATTEMPTS
const MAX_ATTEMPTS = 3; // Max 3 failed attempts before temporary lockout

const loginRateLimiter = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown-ip';
  const now = Date.now();

  const record = loginAttempts.get(ip);

  if (record) {
    // If lockout period has finished, or window expired, reset counter
    if ((record.lockUntil && now >= record.lockUntil) || now > record.resetTime) {
      loginAttempts.delete(ip);
    } else if (record.lockUntil && now < record.lockUntil) {
      const waitSeconds = Math.ceil((record.lockUntil - now) / 1000);
      res.setHeader('Retry-After', waitSeconds);
      return res.status(429).json({
        success: false,
        message: 'Terlalu banyak percobaan gagal. Akses login dikunci sementara.',
        data: {
          count: record.count,
          maxAttempts: MAX_ATTEMPTS,
          remainingAttempts: 0,
          isLocked: true,
          retryAfterSeconds: waitSeconds,
        },
      });
    }
  }

  next();
};

const recordFailedAttempt = (ip) => {
  const now = Date.now();
  let record = loginAttempts.get(ip);

  if (!record || now > record.resetTime || (record.lockUntil && now >= record.lockUntil)) {
    record = {
      count: 1,
      resetTime: now + WINDOW_MS,
      lockUntil: null,
    };
    loginAttempts.set(ip, record);
  } else {
    record.count += 1;
  }

  const isLocked = record.count >= MAX_ATTEMPTS;
  if (isLocked && !record.lockUntil) {
    record.lockUntil = now + LOCKOUT_MS;
  }

  const retryAfterSeconds = isLocked
    ? Math.max(1, Math.ceil((record.lockUntil - now) / 1000))
    : 0;

  return {
    count: record.count,
    maxAttempts: MAX_ATTEMPTS,
    remainingAttempts: Math.max(0, MAX_ATTEMPTS - record.count),
    isLocked,
    retryAfterSeconds,
  };
};

const clearFailedAttempts = (ip) => {
  loginAttempts.delete(ip);
};

module.exports = {
  loginRateLimiter,
  recordFailedAttempt,
  clearFailedAttempts,
  MAX_ATTEMPTS,
};
