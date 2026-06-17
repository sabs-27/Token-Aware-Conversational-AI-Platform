const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_here';

/**
 * Middleware to verify JWT token and attach user info to request
 */
const authMiddleware = async (req, res, next) => {
    try {
        // Get token from cookie (preferred) or header (fallback for compatibility)
        let token = req.cookies.token; // HTTP-only cookie

        console.log('🔍 Auth Check:');
        console.log('   - Cookie Token:', token ? 'Present (Masked)' : 'Missing');

        if (!token) {
            // Fallback to Authorization header for backward compatibility
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith('Bearer ')) {
                token = authHeader.substring(7);
                console.log('   - Header Token:', 'Present (Masked)');
            } else {
                console.log('   - Header Token:', 'Missing');
            }
        }

        if (!token) {
            console.log('❌ Auth Failed: No token provided');
            return res.status(401).json({
                success: false,
                data: null,
                error: 'No token provided',
                code: 'AUTH_ERROR',
                version: '1.0'
            });
        }

        // Verify token
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            console.log('✅ Auth Success:', decoded.username);

            // Attach user info to request
            req.user = {
                userId: decoded.userId,
                username: decoded.username
            };

            next();
        } catch (verifyError) {
            console.error('❌ Auth Verification Failed:', verifyError.message);
            throw verifyError; // Let the outer catch block handle it
        }
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                data: null,
                error: 'Token expired',
                code: 'TOKEN_EXPIRED',
                version: '1.0'
            });
        }
        return res.status(401).json({
            success: false,
            data: null,
            error: 'Invalid token',
            code: 'INVALID_TOKEN',
            version: '1.0'
        });
    }
};

module.exports = authMiddleware;
