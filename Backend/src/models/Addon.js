const mongoose = require('mongoose');

const addonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  options: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Option' }],
  quantity_minimum: { type: Number, default: 0 },
  quantity_maximum: { type: Number, default: 1 },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Addon', addonSchema);
