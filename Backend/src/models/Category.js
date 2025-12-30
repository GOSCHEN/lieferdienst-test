const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  img_menu: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
