const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Rider, Category, Food, Option, Addon, Order, Review, Coupon, Configuration, Admin } = require('../../models');

const mutations = {
  // Auth mutations
  login: async (_, { facebookId, email, password, type, appleId, name, notificationToken }) => {
    let user;

    if (type === 'facebook' && facebookId) {
      user = await User.findOne({ facebookId });
      if (!user && email) {
        user = await User.findOne({ email });
        if (user) {
          user.facebookId = facebookId;
          await user.save();
        }
      }
      if (!user) {
        user = await User.create({
          facebookId,
          email: email || `${facebookId}@facebook.com`,
          name: name || 'Facebook User',
          notificationToken
        });
      }
    } else if (type === 'apple' && appleId) {
      user = await User.findOne({ appleId });
      if (!user && email) {
        user = await User.findOne({ email });
        if (user) {
          user.appleId = appleId;
          await user.save();
        }
      }
      if (!user) {
        user = await User.create({
          appleId,
          email: email || `${appleId}@apple.com`,
          name: name || 'Apple User',
          notificationToken
        });
      }
    } else if (type === 'google' && email) {
      user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          email,
          name: name || 'Google User',
          notificationToken
        });
      }
    } else if (type === 'default' && email && password) {
      user = await User.findOne({ email });
      if (!user) {
        throw new Error('User not found');
      }
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        throw new Error('Invalid password');
      }
    } else {
      throw new Error('Invalid login type or missing credentials');
    }

    if (notificationToken) {
      user.notificationToken = notificationToken;
      await user.save();
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '24h' }
    );

    return {
      userId: user._id,
      token,
      tokenExpiration: 24,
      name: user.name,
      email: user.email,
      phone: user.phone,
      is_active: user.is_active,
      notificationToken: user.notificationToken
    };
  },

  adminLogin: async (_, { email, password }) => {
    let admin = await Admin.findOne({ email });
    
    if (!admin) {
      if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        const hashedPassword = await bcrypt.hash(password, 12);
        admin = await Admin.create({
          name: 'Admin',
          email,
          password: hashedPassword
        });
      } else {
        throw new Error('Invalid credentials');
      }
    } else {
      const isValid = await bcrypt.compare(password, admin.password);
      if (!isValid) {
        throw new Error('Invalid credentials');
      }
    }

    const token = jwt.sign(
      { adminId: admin._id, email: admin.email, isAdmin: true },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '24h' }
    );

    return {
      userId: admin._id,
      token,
      name: admin.name,
      email: admin.email
    };
  },

  riderLogin: async (_, { username, password, notificationToken }) => {
    const rider = await Rider.findOne({ username });
    if (!rider) {
      throw new Error('Rider not found');
    }

    const isValid = await bcrypt.compare(password, rider.password);
    if (!isValid) {
      throw new Error('Invalid password');
    }

    if (notificationToken) {
      rider.notificationToken = notificationToken;
      await rider.save();
    }

    const token = jwt.sign(
      { riderId: rider._id, username: rider.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '24h' }
    );

    return {
      userId: rider._id,
      token
    };
  },

  // User mutations
  createUser: async (_, { userInput }) => {
    const { facebookId, phone, email, password, name, notificationToken, appleId } = userInput;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashedPassword = password ? await bcrypt.hash(password, 12) : null;

    const user = await User.create({
      facebookId,
      phone,
      email,
      password: hashedPassword,
      name,
      notificationToken,
      appleId
    });

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '24h' }
    );

    return {
      userId: user._id,
      token,
      tokenExpiration: 24,
      name: user.name,
      email: user.email,
      phone: user.phone,
      notificationToken: user.notificationToken
    };
  },

  updateUser: async (_, { updateUserInput }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateUserInput },
      { new: true }
    );

    return user;
  },

  updateNotificationStatus: async (_, { offerNotification, orderNotification }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { 
        is_offer_notification: offerNotification,
        is_order_notification: orderNotification
      },
      { new: true }
    );

    return user;
  },

  pushToken: async (_, { token }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { notificationToken: token },
      { new: true }
    );

    return user;
  },

  uploadToken: async (_, { pushToken }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { push_token: pushToken },
      { new: true }
    );

    return user;
  },

  changePassword: async (_, { oldPassword, newPassword }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isValid = await bcrypt.compare(oldPassword, user.password);
    if (!isValid) {
      throw new Error('Invalid old password');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;
    await user.save();

    return true;
  },

  forgotPassword: async (_, { email }) => {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('User not found');
    }
    // In production, send email with reset link
    return { result: true };
  },

  resetPassword: async (_, { password, token }) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const hashedPassword = await bcrypt.hash(password, 12);
      await User.findByIdAndUpdate(decoded.userId, { password: hashedPassword });
      return { result: true };
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  },

  // Address mutations
  createAddress: async (_, { addressInput }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Deselect all other addresses
    user.addresses.forEach(addr => addr.selected = false);
    
    user.addresses.push({ ...addressInput, selected: true });
    await user.save();

    return user;
  },

  editAddress: async (_, { addressInput }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const addressIndex = user.addresses.findIndex(
      addr => addr._id.toString() === addressInput._id
    );

    if (addressIndex === -1) {
      throw new Error('Address not found');
    }

    user.addresses[addressIndex] = { ...user.addresses[addressIndex].toObject(), ...addressInput };
    await user.save();

    return user.addresses[addressIndex];
  },

  deleteAddress: async (_, { id }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.addresses = user.addresses.filter(addr => addr._id.toString() !== id);
    await user.save();

    return user;
  },

  selectAddress: async (_, { id }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.addresses.forEach(addr => {
      addr.selected = addr._id.toString() === id;
    });
    await user.save();

    return user;
  },

  // Food mutations
  createFood: async (_, { foodInput }) => {
    const food = await Food.create(foodInput);
    return await Food.findById(food._id)
      .populate('category')
      .populate({
        path: 'variations.addons',
        populate: { path: 'options' }
      });
  },

  editFood: async (_, { foodInput }) => {
    const { _id, ...updateData } = foodInput;
    const food = await Food.findByIdAndUpdate(_id, updateData, { new: true })
      .populate('category')
      .populate({
        path: 'variations.addons',
        populate: { path: 'options' }
      });
    return food;
  },

  deleteFood: async (_, { id }) => {
    const food = await Food.findByIdAndUpdate(id, { is_active: false }, { new: true });
    return food;
  },

  // Category mutations
  createCategory: async (_, { category }) => {
    return await Category.create(category);
  },

  editCategory: async (_, { category }) => {
    const { _id, ...updateData } = category;
    return await Category.findByIdAndUpdate(_id, updateData, { new: true });
  },

  deleteCategory: async (_, { id }) => {
    return await Category.findByIdAndDelete(id);
  },

  // Rider mutations
  createRider: async (_, { riderInput }) => {
    const hashedPassword = await bcrypt.hash(riderInput.password, 12);
    return await Rider.create({ ...riderInput, password: hashedPassword });
  },

  editRider: async (_, { riderInput }) => {
    const { _id, password, ...updateData } = riderInput;
    if (password) {
      updateData.password = await bcrypt.hash(password, 12);
    }
    return await Rider.findByIdAndUpdate(_id, updateData, { new: true });
  },

  deleteRider: async (_, { id }) => {
    return await Rider.findByIdAndDelete(id);
  },

  toggleAvailablity: async (_, { id }, { riderId }) => {
    const searchId = id || riderId;
    const rider = await Rider.findById(searchId);
    rider.available = !rider.available;
    await rider.save();
    return rider;
  },

  updateRiderLocation: async (_, { latitude, longitude }, { riderId }) => {
    if (!riderId) {
      throw new Error('Not authenticated');
    }

    const rider = await Rider.findByIdAndUpdate(
      riderId,
      { location: { latitude, longitude } },
      { new: true }
    );

    // Publish location update for subscriptions
    const { pubsub } = require('./subscriptions');
    pubsub.publish(`RIDER_LOCATION_${riderId}`, { subscriptionRiderLocation: rider });

    return rider;
  },

  // Order mutations
  placeOrder: async (_, { orderInput, paymentMethod, couponCode, address }, { userId, pubsub }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const config = await Configuration.findOne();
    const orderCount = await Order.countDocuments();
    const orderId = `${config?.order_id_prefix || 'ORD-'}${String(orderCount + 1).padStart(6, '0')}`;

    // Calculate order amount
    let orderAmount = 0;
    const items = [];

    for (const item of orderInput) {
      const food = await Food.findById(item.food);
      if (!food) {
        throw new Error(`Food item not found: ${item.food}`);
      }

      let itemPrice = item.variation.discounted > 0 ? item.variation.discounted : item.variation.price;
      
      // Add addon prices
      if (item.addons) {
        for (const addon of item.addons) {
          if (addon.options) {
            for (const option of addon.options) {
              itemPrice += option.price || 0;
            }
          }
        }
      }

      orderAmount += itemPrice * item.quantity;
      items.push({
        food: item.food,
        variation: item.variation,
        addons: item.addons,
        quantity: item.quantity
      });
    }

    // Apply coupon if provided
    let coupon = null;
    if (couponCode) {
      coupon = await Coupon.findOne({ code: couponCode, enabled: true });
      if (coupon) {
        orderAmount = orderAmount - (orderAmount * coupon.discount / 100);
      }
    }

    const deliveryCharges = config?.delivery_charges || 5;
    orderAmount += deliveryCharges;

    const order = await Order.create({
      order_id: orderId,
      user: userId,
      items,
      delivery_address: address,
      delivery_charges: deliveryCharges,
      order_amount: orderAmount,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'COD' ? 'PENDING' : 'PENDING',
      order_status: 'PENDING',
      status_queue: { pending: new Date() },
      coupon: coupon?._id
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .populate('review');

    // Publish for admin subscription
    const { pubsub: ps } = require('./subscriptions');
    ps.publish('ORDER_PLACED', { subscribePlaceOrder: { order: populatedOrder, origin: 'new' } });
    ps.publish('UNASSIGNED_ORDER', { unassignedOrder: { userId, origin: 'new', order: populatedOrder } });

    return populatedOrder;
  },

  updateOrderStatus: async (_, { id, status, reason }, { pubsub }) => {
    const statusQueue = {};
    const statusKey = status.toLowerCase();
    statusQueue[`status_queue.${statusKey}`] = new Date();

    const order = await Order.findByIdAndUpdate(
      id,
      { 
        order_status: status,
        reason,
        ...statusQueue
      },
      { new: true }
    )
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .populate('review');

    // Publish for customer subscription
    const { pubsub: ps } = require('./subscriptions');
    ps.publish(`ORDER_STATUS_${order.user._id}`, { 
      orderStatusChanged: { 
        userId: order.user._id.toString(), 
        origin: 'status_update', 
        order 
      } 
    });

    return order;
  },

  updateOrderStatusRider: async (_, { id, status }, { riderId }) => {
    if (!riderId) {
      throw new Error('Not authenticated');
    }

    const statusQueue = {};
    const statusKey = status.toLowerCase();
    statusQueue[`status_queue.${statusKey}`] = new Date();

    const order = await Order.findByIdAndUpdate(
      id,
      { 
        order_status: status,
        ...statusQueue
      },
      { new: true }
    )
      .populate('user')
      .populate('rider')
      .populate('items.food');

    // Publish for customer subscription
    const { pubsub: ps } = require('./subscriptions');
    ps.publish(`ORDER_STATUS_${order.user._id}`, { 
      orderStatusChanged: { 
        userId: order.user._id.toString(), 
        origin: 'rider_update', 
        order 
      } 
    });

    return order;
  },

  updatePaymentStatus: async (_, { id, status }) => {
    const updateData = { payment_status: status };
    if (status === 'PAID') {
      const order = await Order.findById(id);
      updateData.paid_amount = order.order_amount;
    }

    return await Order.findByIdAndUpdate(id, updateData, { new: true })
      .populate('user')
      .populate('rider')
      .populate('items.food');
  },

  assignRider: async (_, { id, riderId }) => {
    const order = await Order.findByIdAndUpdate(
      id,
      { rider: riderId },
      { new: true }
    )
      .populate('user')
      .populate('rider')
      .populate('items.food');

    // Publish for rider subscription
    const { pubsub: ps } = require('./subscriptions');
    ps.publish(`ASSIGN_RIDER_${riderId}`, { 
      subscriptionAssignRider: { 
        userId: order.user._id.toString(), 
        origin: 'assigned', 
        order 
      } 
    });

    return order;
  },

  assignOrder: async (_, { id }, { riderId }) => {
    if (!riderId) {
      throw new Error('Not authenticated');
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { rider: riderId },
      { new: true }
    )
      .populate('user')
      .populate('rider')
      .populate('items.food');

    return order;
  },

  updateStatus: async (_, { id, status, reason }) => {
    return await Order.findByIdAndUpdate(
      id,
      { status, reason },
      { new: true }
    );
  },

  // Option mutations
  createOptions: async (_, { optionInput }) => {
    const options = await Option.insertMany(optionInput);
    return options;
  },

  editOption: async (_, { optionInput }) => {
    const { _id, ...updateData } = optionInput;
    return await Option.findByIdAndUpdate(_id, updateData, { new: true });
  },

  deleteOption: async (_, { id }) => {
    await Option.findByIdAndDelete(id);
    return true;
  },

  // Addon mutations
  createAddons: async (_, { addonInput }) => {
    const addons = await Addon.insertMany(addonInput);
    return await Addon.find({ _id: { $in: addons.map(a => a._id) } }).populate('options');
  },

  editAddon: async (_, { addonInput }) => {
    const { _id, ...updateData } = addonInput;
    return await Addon.findByIdAndUpdate(_id, updateData, { new: true }).populate('options');
  },

  deleteAddon: async (_, { id }) => {
    await Addon.findByIdAndUpdate(id, { is_active: false });
    return true;
  },

  // Coupon mutations
  createCoupon: async (_, { couponInput }) => {
    return await Coupon.create(couponInput);
  },

  editCoupon: async (_, { couponInput }) => {
    const { _id, ...updateData } = couponInput;
    return await Coupon.findByIdAndUpdate(_id, updateData, { new: true });
  },

  deleteCoupon: async (_, { id }) => {
    await Coupon.findByIdAndDelete(id);
    return true;
  },

  coupon: async (_, { coupon }) => {
    const foundCoupon = await Coupon.findOne({ code: coupon, enabled: true });
    if (!foundCoupon) {
      throw new Error('Invalid coupon code');
    }
    return foundCoupon;
  },

  // Review mutations
  reviewOrder: async (_, { reviewInput }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const { orderId, rating, description } = reviewInput;

    const review = await Review.create({
      order: orderId,
      rating,
      description
    });

    const order = await Order.findByIdAndUpdate(
      orderId,
      { review: review._id },
      { new: true }
    )
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .populate('review');

    return order;
  },

  // Configuration mutations
  saveOrderConfiguration: async (_, { configurationInput }) => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create(configurationInput);
    } else {
      config = await Configuration.findByIdAndUpdate(
        config._id,
        configurationInput,
        { new: true }
      );
    }
    return config;
  },

  saveEmailConfiguration: async (_, { configurationInput }) => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create(configurationInput);
    } else {
      config = await Configuration.findByIdAndUpdate(
        config._id,
        configurationInput,
        { new: true }
      );
    }
    return config;
  },

  saveMongoConfiguration: async (_, { configurationInput }) => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create(configurationInput);
    } else {
      config = await Configuration.findByIdAndUpdate(
        config._id,
        configurationInput,
        { new: true }
      );
    }
    return config;
  },

  savePaypalConfiguration: async (_, { configurationInput }) => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create(configurationInput);
    } else {
      config = await Configuration.findByIdAndUpdate(
        config._id,
        configurationInput,
        { new: true }
      );
    }
    return config;
  },

  saveStripeConfiguration: async (_, { configurationInput }) => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create(configurationInput);
    } else {
      config = await Configuration.findByIdAndUpdate(
        config._id,
        configurationInput,
        { new: true }
      );
    }
    return config;
  },

  saveDeliveryConfiguration: async (_, { configurationInput }) => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create(configurationInput);
    } else {
      config = await Configuration.findByIdAndUpdate(
        config._id,
        configurationInput,
        { new: true }
      );
    }
    return config;
  },

  saveCurrencyConfiguration: async (_, { configurationInput }) => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create(configurationInput);
    } else {
      config = await Configuration.findByIdAndUpdate(
        config._id,
        configurationInput,
        { new: true }
      );
    }
    return config;
  },

  // Notification mutations
  sendNotificationUser: async (_, { notificationTitle, notificationBody }) => {
    // In production, implement push notification logic here
    console.log('Sending notification:', notificationTitle, notificationBody);
    return true;
  }
};

module.exports = mutations;
