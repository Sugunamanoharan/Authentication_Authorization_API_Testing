
const { rateLimit } = require('express-rate-limit');
const authenticateToken = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/roleMiddleware');

const jwt = require('jsonwebtoken');
const express = require('express');
const bcrypt = require('bcryptjs');
const fs = require('fs').promises;
const path = require('path');
const { randomUUID } = require('crypto');

const router = express.Router();

const usersFile = path.join(__dirname, '../data/users.json');

// Login Rate Limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many login attempts. Please try again later.'
    }
});

// POST - User Registration
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid input format'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: 'Please enter a valid email address'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters'
            });
        }

        // Read existing users
        const data = await fs.readFile(usersFile, 'utf8');
        const users = JSON.parse(data);

        // Check duplicate email
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = users.find(
            user => user.email === normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = {
            id: randomUUID(),
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'user'
        };

        // Save user
        users.push(newUser);

        await fs.writeFile(
            usersFile,
            JSON.stringify(users, null, 2)
        );

        // Return response without password
        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Registration Error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
});


// POST - User Login (Rate Limited)
router.post('/login', loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid input format'
            });
        }

        // Read users from JSON database
        const data = await fs.readFile(usersFile, 'utf8');
        const users = JSON.parse(data);

        // Find user by email
        const normalizedEmail = email.trim().toLowerCase();

        const user = users.find(
            user => user.email === normalizedEmail
        );

        // Check whether user exists
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Compare entered password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '15m'
            }
        );

        // Send successful login response
        return res.status(200).json({
            message: 'Login successful',
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login Error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
});


// GET - User Profile (Protected API)
router.get('/profile', authenticateToken, (req, res) => {
    return res.status(200).json({
        message: 'Access granted',
        user: {
            id: req.user.id,
            email: req.user.email,
            role: req.user.role
        }
    });
});


// GET - Admin Only Route
router.get(
    '/admin',
    authenticateToken,
    authorizeRole('admin'),
    (req, res) => {
        return res.status(200).json({
            message: 'Welcome Admin! Access granted.',
            user: {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role
            }
        });
    }
);


// GET - User Only Route
router.get(
    '/user',
    authenticateToken,
    authorizeRole('user'),
    (req, res) => {
        return res.status(200).json({
            message: 'Welcome User! Access granted.',
            user: {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role
            }
        });
    }
);


// PUT - Update User Profile
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { name, email, role } = req.body || {};

        // Prevent users from changing their own role
        if (role !== undefined) {
            return res.status(403).json({
                message: 'You are not allowed to change your role'
            });
        }

        // Validate allowed fields
        if (name === undefined && email === undefined) {
            return res.status(400).json({
                message: 'At least one profile field is required'
            });
        }

        // Validate name
        if (
            name !== undefined &&
            (
                typeof name !== 'string' ||
                !name.trim() ||
                !/^[\p{L}\s'-]+$/u.test(name.trim())
            )
        ) {
            return res.status(400).json({
                message: 'Name contains invalid characters'
            });
        }

        // Validate email
        if (
            email !== undefined &&
            (
                typeof email !== 'string' ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            )
        ) {
            return res.status(400).json({
                message: 'Please enter a valid email address'
            });
        }

        // Read users
        const data = await fs.readFile(usersFile, 'utf8');
        const users = JSON.parse(data);

        // Find authenticated user using token ID
        const userIndex = users.findIndex(
            user => user.id === req.user.id
        );

        if (userIndex === -1) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Check duplicate email
        if (email !== undefined) {
            const normalizedEmail = email.trim().toLowerCase();

            const existingUser = users.find(
                user =>
                    user.email === normalizedEmail &&
                    user.id !== req.user.id
            );

            if (existingUser) {
                return res.status(409).json({
                    message: 'Email already registered'
                });
            }

            users[userIndex].email = normalizedEmail;
        }

        // Update permitted fields
        if (name !== undefined) {
            users[userIndex].name = name.trim();
        }

        // Save changes
        await fs.writeFile(
            usersFile,
            JSON.stringify(users, null, 2)
        );

        return res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: users[userIndex].id,
                name: users[userIndex].name,
                email: users[userIndex].email,
                role: users[userIndex].role
            }
        });

    } catch (error) {
        console.error('Profile Update Error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
});

module.exports = router;
