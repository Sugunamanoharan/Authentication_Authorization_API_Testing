require('dotenv').config();
const jwt = require('jsonwebtoken');

const token = jwt.sign(
    {
        id: 'test-user-123',
        email: 'test@example.com',
        role: 'manager'
    },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
);

console.log(token);