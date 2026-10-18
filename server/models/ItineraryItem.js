const mongoose = require('mongoose');

const itineraryItemSchema = new mongoose.Schema({
  xid: {
    type: String,
    required: [true, 'Place ID (xid) is required'],
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Place name is required'],
    trim: true,
  },
  kinds: {
    type: String,
    default: '',
  },
  point: {
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
  },
  image: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  city: {
    type: String,
    default: '',
  },
  country: {
    type: String,
    default: '',
  },
  rate: {
    type: Number,
    default: 0,
  },
  notes: {
    type: String,
    default: '',
    maxlength: [500, 'Notes cannot exceed 500 characters'],
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ItineraryItem', itineraryItemSchema);
