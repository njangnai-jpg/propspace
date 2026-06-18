const jwt = require('jsonwebtoken');
const User = require('../models/User');

// REQUIREMENT: Token validation must happen server-side before any DB query
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized — no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the user record to the request (password excluded)
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized — user no longer exists' });
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized — token invalid or expired' });
  }
};

module.exports = { protect };
