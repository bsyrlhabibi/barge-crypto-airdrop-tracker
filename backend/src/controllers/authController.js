const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { generateToken } = require('../middleware/auth');

// Register user
const register = async (req, res) => {
  const { username, email, password, full_name } = req.validatedBody;

  // Check if user exists
  const existingUser = await db.oneOrNone(
    'SELECT id FROM users WHERE email = $1 OR username = $2',
    [email, username]
  );

  if (existingUser) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'USER_EXISTS',
        message: 'Email or username already registered'
      }
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await db.one(
    `INSERT INTO users (username, email, password_hash, full_name, is_verified)
     VALUES ($1, $2, $3, $4, true)
     RETURNING id, username, email, full_name`,
    [username, email, hashedPassword, full_name]
  );

  // Create notification preferences
  await db.none(
    'INSERT INTO notification_preferences (user_id) VALUES ($1)',
    [user.id]
  );

  // Generate token
  const token = generateToken(user.id, user.email);

  res.status(201).json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      token
    }
  });
};

// Login user
const login = async (req, res) => {
  const { email, password } = req.validatedBody;

  // Find user
  const user = await db.oneOrNone(
    'SELECT id, username, email, password_hash, full_name FROM users WHERE email = $1 AND is_active = true',
    [email]
  );

  if (!user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password'
      }
    });
  }

  // Verify password
  const passwordMatch = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatch) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password'
      }
    });
  }

  // Update last login
  await db.none(
    'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
    [user.id]
  );

  // Generate token
  const token = generateToken(user.id, user.email);

  res.json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      token
    }
  });
};

// Logout user
const logout = async (req, res) => {
  // Token invalidation can be handled via Redis blacklist if needed
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
};

// Refresh token
const refreshToken = async (req, res) => {
  const userId = req.user.id;
  const email = req.user.email;

  const token = generateToken(userId, email);

  res.json({
    success: true,
    data: {
      token
    }
  });
};

module.exports = {
  register,
  login,
  logout,
  refreshToken
};
