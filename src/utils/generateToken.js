const jwt = require('jsonwebtoken');

/**
 * Generate JWT token for a user
 * @param {string} id - User ID
 * @param {string} role - User Role
 */
const generateToken = (id, role = 'student') => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'studyhub_secret_key_2025',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

module.exports = generateToken;
