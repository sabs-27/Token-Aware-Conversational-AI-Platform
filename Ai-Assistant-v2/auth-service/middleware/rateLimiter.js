const rateLimit = require('express-rate-limit');

// Auth rate limiter - strict for login/register
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: {
        success: false,
        error: 'Too many authentication attempts. Please try again later.',
        code: 'RATE_LIMIT'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Chat rate limiter - moderate for AI chat
const chatLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 20, // 20 requests per minute
    message: {
        success: false,
        error: 'Too many messages. Please slow down.',
        code: 'RATE_LIMIT'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Memory training limiter - very strict for expensive operations
const memoryLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 requests per hour
    message: {
        success: false,
        error: 'Memory training limit reached. Please try again later.',
        code: 'RATE_LIMIT'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// General API limiter
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
    message: {
        success: false,
        error: 'Too many requests. Please try again later.',
        code: 'RATE_LIMIT'
    },
    standardHeaders: true,
    legacyHeaders: false
});

module.exports = {
    authLimiter,
    chatLimiter,
    memoryLimiter,
    generalLimiter
};
