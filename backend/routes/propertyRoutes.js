const express = require('express');
const { body } = require('express-validator');
const {
  getAllProperties,
  getPropertyById,
  getMyProperties,
  createProperty,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Reusable validation rules for create and update
const propertyRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }).withMessage('Title max 120 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('country').trim().notEmpty().withMessage('Country is required'),
  body('type').isIn(['Apartment', 'House', 'Studio']).withMessage('Type must be Apartment, House, or Studio'),
  body('listingType').isIn(['rent', 'sale']).withMessage('Listing type must be rent or sale'),
];

// ── REQUIREMENT: RESTful API Compliance ──────────────────────────
// GET    /api/properties          → public feed (with optional filters)
// GET    /api/properties/my       → private feed (must be before /:id)
// GET    /api/properties/:id      → single public listing
// POST   /api/properties          → create (authenticated)
// PUT    /api/properties/:id      → update (authenticated + owner)
// DELETE /api/properties/:id      → delete (authenticated + owner)
// ─────────────────────────────────────────────────────────────────

router.get('/', getAllProperties);
router.get('/my', protect, getMyProperties);    // MUST precede /:id
router.get('/:id', getPropertyById);

router.post('/', protect, propertyRules, createProperty);
router.put('/:id', protect, propertyRules, updateProperty);
router.delete('/:id', protect, deleteProperty);

module.exports = router;
