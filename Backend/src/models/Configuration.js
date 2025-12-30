const mongoose = require('mongoose');

const configurationSchema = new mongoose.Schema({
  order_id_prefix: { type: String, default: 'ORD-' },
  email: { type: String },
  password: { type: String },
  enable_email: { type: Boolean, default: false },
  client_id: { type: String },
  client_secret: { type: String },
  sandbox: { type: Boolean, default: true },
  publishable_key: { type: String },
  secret_key: { type: String },
  delivery_charges: { type: Number, default: 5 },
  currency: { type: String, default: 'USD' },
  currency_symbol: { type: String, default: '$' },
  mongodb_url: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Configuration', configurationSchema);
