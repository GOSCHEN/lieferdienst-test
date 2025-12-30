const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Option', optionSchema);
