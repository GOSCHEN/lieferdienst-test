const mongoose = require('mongoose');

const orderItemAddonOptionSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId },
  title: { type: String },
  description: { type: String },
  price: { type: Number }
});

const orderItemAddonSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId },
  title: { type: String },
  description: { type: String },
  quantity_minimum: { type: Number },
  quantity_maximum: { type: Number },
  options: [orderItemAddonOptionSchema]
});

const orderItemVariationSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId },
  title: { type: String },
  price: { type: Number },
  discounted: { type: Number }
});

const orderItemSchema = new mongoose.Schema({
  food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food' },
  variation: orderItemVariationSchema,
  addons: [orderItemAddonSchema],
  quantity: { type: Number, required: true, default: 1 }
});

const deliveryAddressSchema = new mongoose.Schema({
  label: { type: String },
  delivery_address: { type: String },
  details: { type: String },
  longitude: { type: String },
  latitude: { type: String }
});

const statusQueueSchema = new mongoose.Schema({
  pending: { type: Date },
  preparing: { type: Date },
  picked: { type: Date },
  delivered: { type: Date },
  cancelled: { type: Date }
});

const orderSchema = new mongoose.Schema({
  order_id: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rider: { type: mongoose.Schema.Types.ObjectId, ref: 'Rider' },
  items: [orderItemSchema],
  delivery_address: deliveryAddressSchema,
  delivery_charges: { type: Number, default: 0 },
  order_amount: { type: Number, required: true },
  paid_amount: { type: Number, default: 0 },
  payment_method: { type: String, enum: ['COD', 'PAYPAL', 'STRIPE', 'CARD'], default: 'COD' },
  payment_status: { type: String, enum: ['PENDING', 'PAID', 'FAILED'], default: 'PENDING' },
  order_status: { type: String, enum: ['PENDING', 'ACCEPTED', 'PREPARING', 'PICKED', 'DELIVERED', 'CANCELLED'], default: 'PENDING' },
  status_queue: statusQueueSchema,
  reason: { type: String },
  status: { type: Boolean, default: true },
  review: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' },
  coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
