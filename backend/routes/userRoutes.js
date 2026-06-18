const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile, updatePassword } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All user routes require a valid JWT
router.use(protect);

// REQUIREMENT: Profile Read/Write
router.get('/profile', getProfile);

router.put(
  '/profile',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty if provided'),
    body('phone').optional().trim(),
    body('avatar').optional().isURL().withMessage('Avatar must be a valid URL'),
  ],
  updateProfile
);

// REQUIREMENT: Update password by verifying old password first
router.put('/password', updatePassword);

module.exports = router;
