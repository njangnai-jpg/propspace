const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

// Helper: sign a JWT for a given user id
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Format a safe user object (never expose the password)
const safeUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  name: user.name,
  phone: user.phone,
  avatar: user.avatar,
});

// ─────────────────────────────────────────────
// POST /api/auth/register
// REQUIREMENT: unique email + username, salted & hashed password
// ─────────────────────────────────────────────
const register = async (req, res) => {
  // Payload sanitation — express-validator results
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() }); // 400 Bad Request
  }

  const { username, email, password, name } = req.body;

  try {
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(400).json({ message: 'Email or username is already taken' });
    }

    // Password is hashed inside the User pre-save hook
    const user = await User.create({ username, email, password, name });

    return res.status(201).json({ // 201 Created
      token: signToken(user._id),
      user: safeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/login
// REQUIREMENT: JWT generation upon successful authentication
// ─────────────────────────────────────────────
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // select('+password') re-enables the field hidden by select:false in the schema
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' }); // 401
    }

    return res.status(200).json({ // 200 OK
      token: signToken(user._id),
      user: safeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/auth/me  (protected)
// ─────────────────────────────────────────────
const getMe = async (req, res) => {
  return res.status(200).json({ user: safeUser(req.user) });
};

module.exports = { register, login, getMe };
