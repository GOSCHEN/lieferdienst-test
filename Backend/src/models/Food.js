const mongoose = require('mongoose');

const variationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  discounted: { type: Number, default: 0 },
  addons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Addon' }]
});

const foodSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  img_url: { type: String },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  variations: [variationSchema],
  stock: { type: Number, default: 0 },
  tag: { type: String },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);
