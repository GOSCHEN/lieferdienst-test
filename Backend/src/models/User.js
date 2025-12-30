const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home' },
  delivery_address: { type: String, required: true },
  details: { type: String },
  longitude: { type: String, required: true },
  latitude: { type: String, required: true },
  selected: { type: Boolean, default: false }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  phone: { type: String },
  facebookId: { type: String },
  appleId: { type: String },
  addresses: [addressSchema],
  notificationToken: { type: String },
  is_active: { type: Boolean, default: true },
  is_order_notification: { type: Boolean, default: true },
  is_offer_notification: { type: Boolean, default: true },
  push_token: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
