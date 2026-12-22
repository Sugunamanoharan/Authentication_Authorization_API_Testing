const jwt = require('jsonwebtoken');

const payload = {
    id: 'test-user-123',
    email: 'david@gmail.com',
    role: 'user'
};

const wrongSecret = 'WrongTestSecret123';

const token = jwt.sign(payload, wrongSecret, {
    expiresIn: '15m'
});

console.log('Wrong Secret Token:', token);