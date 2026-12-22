

const jwt = require('jsonwebtoken');

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {

    // Get Authorization header
    const authHeader = req.headers['authorization'];

    // Check whether Authorization header is provided
    if (!authHeader) {
        return res.status(401).json({
            message: 'Access denied. Token is required'
        });
    }

    // Validate Bearer scheme and token format
    const parts = authHeader.trim().split(/\s+/);

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({
            message: 'Invalid authorization format. Use Bearer token'
        });
    }

    // Extract JWT token
    const token = parts[1];

    // Verify JWT token
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {

        if (err) {
            return res.status(401).json({
                message: 'Invalid or expired token'
            });
        }

        // Store verified user information
        req.user = user;

        // Continue to the next middleware or route
        next();
    });
};

module.exports = authenticateToken;
