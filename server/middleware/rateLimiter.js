const rateLimit = require('express-rate-limit');

/**
 * Rate limiter with pluggable store interface.
 * Default: in-memory store (built into express-rate-limit).
 * Redis: drop in rate-limit-redis when ready.
 *
 * Example Redis integration (future):
 *   const RedisStore = require('rate-limit-redis');
 *   const redisClient = require('../config/redis');
 *   store = new RedisStore({ sendCommand: (...args) => redisClient.sendCommand(args) });
 */

const getStore = () => {
  // Pluggable: return RedisStore instance when Redis is configured
  // For now, use the default in-memory store
  return undefined; // express-rate-limit uses MemoryStore by default
};

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per window
  message: { message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
  store: getStore(),
});

// Strict limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many authentication attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
  store: getStore(),
});

// Strict limiter for AI message endpoints
const messageLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20,
  message: { message: 'Too many messages, please slow down' },
  standardHeaders: true,
  legacyHeaders: false,
  store: getStore(),
});

module.exports = { apiLimiter, authLimiter, messageLimiter };
