const mongoose = require('mongoose');

// REQUIREMENT: schema must reference the owning user account ID
const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    // REQUIREMENT: Apartment, House, Studio
    type: {
      type: String,
      enum: {
        values: ['Apartment', 'House', 'Studio'],
        message: 'Property type must be Apartment, House, or Studio',
      },
      required: [true, 'Property type is required'],
    },
    listingType: {
      type: String,
      enum: {
        values: ['rent', 'sale'],
        message: 'Listing type must be rent or sale',
      },
      required: [true, 'Listing type is required'],
    },
    images: [{ type: String }],

    // REQUIREMENT: Database Schema Optimisation — ObjectId reference to User
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
    },
  },
  { timestamps: true }
);

// Compound index for the two most common filter axes
propertySchema.index({ city: 1, price: 1 });
propertySchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('Property', propertySchema);
