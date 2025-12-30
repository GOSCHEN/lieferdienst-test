const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  latitude: { type: String },
  longitude: { type: String }
});

const riderSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  available: { type: Boolean, default: true },
  location: locationSchema,
  notificationToken: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Rider', riderSchema);
