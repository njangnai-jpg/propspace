const { validationResult } = require('express-validator');
const User = require('../models/User');

// ─────────────────────────────────────────────
// GET /api/users/profile  (protected)
// REQUIREMENT: Profile Read
// ─────────────────────────────────────────────
const getProfile = async (req, res) => {
  return res.status(200).json({ user: req.user });
};

// ─────────────────────────────────────────────
// PUT /api/users/profile  (protected)
// REQUIREMENT: Change profile name, phone, avatar link
// ─────────────────────────────────────────────
const updateProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, phone, avatar } = req.body;

  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({ user });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/users/password  (protected)
// REQUIREMENT: Update password by verifying old password first
// ─────────────────────────────────────────────
const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: 'Both oldPassword and newPassword are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }

  try {
    // Must re-select password because it is hidden by default
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.matchPassword(oldPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' }); // 401
    }

    user.password = newPassword; // pre-save hook will hash this automatically
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = { getProfile, updateProfile, updatePassword };
