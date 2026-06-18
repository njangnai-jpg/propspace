const { validationResult } = require('express-validator');
const Property = require('../models/Property');

// ─────────────────────────────────────────────
// GET /api/properties  — PUBLIC
// REQUIREMENT: Anyone can view and filter by city / price range
// ─────────────────────────────────────────────
const getAllProperties = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, type, listingType } = req.query;
    const filter = {};

    if (city) filter.city = { $regex: city, $options: 'i' };
    if (type) filter.type = type;
    if (listingType) filter.listingType = listingType;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const properties = await Property.find(filter)
      .populate('owner', 'username name avatar') // join owner details
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: properties.length, properties }); // 200 OK
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/properties/:id  — PUBLIC
// ─────────────────────────────────────────────
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate(
      'owner',
      'username name avatar'
    );
    if (!property) {
      return res.status(404).json({ message: 'Property not found' }); // 404 Not Found
    }
    return res.status(200).json({ property });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/properties/my  — PRIVATE
// REQUIREMENT: "My Listings" — only properties authored by the requesting user
// ─────────────────────────────────────────────
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id })
      .populate('owner', 'username name avatar')
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: properties.length, properties });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /api/properties  — PRIVATE
// REQUIREMENT: Authenticated users create listings
// ─────────────────────────────────────────────
const createProperty = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() }); // 400 Bad Request
  }

  try {
    const property = await Property.create({
      ...req.body,
      owner: req.user._id, // link to the authenticated user's ID
    });

    await property.populate('owner', 'username name avatar');

    return res.status(201).json({ property }); // 201 Created
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/properties/:id  — PRIVATE (owner only)
// REQUIREMENT: Non-authors must be blocked at the backend — 403 Forbidden
// ─────────────────────────────────────────────
const updateProperty = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' }); // 404
    }

    // REQUIREMENT: Object-ownership check at server level
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ // 403 Forbidden
        message: 'Forbidden — you are not the owner of this listing',
      });
    }

    const updated = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('owner', 'username name avatar');

    return res.status(200).json({ property: updated }); // 200 OK
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /api/properties/:id  — PRIVATE (owner only)
// ─────────────────────────────────────────────
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' }); // 404
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ // 403 Forbidden
        message: 'Forbidden — you are not the owner of this listing',
      });
    }

    await property.deleteOne();
    return res.status(200).json({ message: 'Property deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllProperties,
  getPropertyById,
  getMyProperties,
  createProperty,
  updateProperty,
  deleteProperty,
};
