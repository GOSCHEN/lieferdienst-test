const { User, Rider, Category, Food, Option, Addon, Order, Review, Coupon, Configuration } = require('../../models');

const queries = {
  // Food queries
  foods: async (_, { page = 0 }) => {
    const limit = 20;
    const foods = await Food.find({ is_active: true })
      .populate('category')
      .populate({
        path: 'variations.addons',
        populate: { path: 'options' }
      })
      .skip(page * limit)
      .limit(limit);
    return foods;
  },

  foodByCategory: async (_, { category, onSale, inStock, min, max, search }) => {
    const query = { category, is_active: true };
    
    if (inStock) {
      query.stock = { $gt: 0 };
    }
    
    const foods = await Food.find(query)
      .populate('category')
      .populate({
        path: 'variations.addons',
        populate: { path: 'options' }
      });

    let result = foods;

    if (onSale) {
      result = result.filter(food => 
        food.variations.some(v => v.discounted > 0)
      );
    }

    if (min !== undefined || max !== undefined) {
      result = result.filter(food => {
        const prices = food.variations.map(v => v.discounted > 0 ? v.discounted : v.price);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        return (min === undefined || maxPrice >= min) && (max === undefined || minPrice <= max);
      });
    }

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(food => 
        food.title.toLowerCase().includes(searchLower) ||
        (food.description && food.description.toLowerCase().includes(searchLower))
      );
    }

    return result;
  },

  foodByIds: async (_, { ids }) => {
    const foods = await Food.find({ _id: { $in: ids }, is_active: true })
      .populate('category')
      .populate({
        path: 'variations.addons',
        populate: { path: 'options' }
      });
    return foods;
  },

  // Category queries
  categories: async () => {
    return await Category.find();
  },

  allCategories: async (_, { page = 0 }) => {
    const limit = 20;
    return await Category.find().skip(page * limit).limit(limit);
  },

  // User queries
  users: async (_, { page = 0 }) => {
    const limit = 20;
    return await User.find().skip(page * limit).limit(limit);
  },

  profile: async (_, __, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }
    return await User.findById(userId);
  },

  // Rider queries
  riders: async () => {
    return await Rider.find();
  },

  rider: async (_, { id }, { riderId }) => {
    const searchId = id || riderId;
    if (!searchId) {
      throw new Error('Rider ID required');
    }
    return await Rider.findById(searchId);
  },

  availableRiders: async () => {
    return await Rider.find({ available: true });
  },

  // Order queries
  orders: async (_, { offset = 0 }, { userId }) => {
    if (!userId) {
      throw new Error('Not authenticated');
    }
    const limit = 20;
    return await Order.find({ user: userId })
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .populate('review')
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit);
  },

  allOrders: async (_, { page = 0, rows = 20, search }) => {
    const query = {};
    if (search) {
      query.$or = [
        { order_id: { $regex: search, $options: 'i' } }
      ];
    }
    return await Order.find(query)
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .populate('review')
      .sort({ createdAt: -1 })
      .skip(page * rows)
      .limit(rows);
  },

  order: async (_, { id }) => {
    return await Order.findById(id)
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .populate('review');
  },

  assignedOrders: async (_, { id }, { riderId }) => {
    const searchId = id || riderId;
    if (!searchId) {
      throw new Error('Rider ID required');
    }
    return await Order.find({ 
      rider: searchId,
      order_status: { $nin: ['DELIVERED', 'CANCELLED'] }
    })
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .sort({ createdAt: -1 });
  },

  unassignedOrders: async () => {
    return await Order.find({ 
      rider: null,
      order_status: { $nin: ['DELIVERED', 'CANCELLED'] }
    })
      .populate('user')
      .populate('rider')
      .populate('items.food')
      .sort({ createdAt: -1 });
  },

  orderCount: async () => {
    return await Order.countDocuments();
  },

  // Configuration queries
  configuration: async () => {
    let config = await Configuration.findOne();
    if (!config) {
      config = await Configuration.create({
        order_id_prefix: process.env.ORDER_ID_PREFIX || 'ORD-',
        currency: process.env.DEFAULT_CURRENCY || 'USD',
        currency_symbol: process.env.DEFAULT_CURRENCY_SYMBOL || '$',
        delivery_charges: parseFloat(process.env.DEFAULT_DELIVERY_CHARGES) || 5
      });
    }
    return config;
  },

  // Option queries
  options: async () => {
    return await Option.find();
  },

  allOptions: async (_, { page = 0 }) => {
    const limit = 20;
    return await Option.find().skip(page * limit).limit(limit);
  },

  // Addon queries
  addons: async () => {
    return await Addon.find({ is_active: true }).populate('options');
  },

  allAddons: async (_, { page = 0 }) => {
    const limit = 20;
    return await Addon.find().populate('options').skip(page * limit).limit(limit);
  },

  // Coupon queries
  coupons: async () => {
    return await Coupon.find();
  },

  // Review queries
  allReviews: async (_, { offset = 0 }) => {
    const limit = 20;
    return await Review.find({ is_active: true })
      .populate({
        path: 'order',
        populate: [
          { path: 'user' },
          { path: 'items.food' }
        ]
      })
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit);
  },

  // Dashboard queries
  getDashboardTotal: async (_, { starting_date, ending_date }) => {
    const dateQuery = {};
    if (starting_date) {
      dateQuery.createdAt = { $gte: new Date(starting_date) };
    }
    if (ending_date) {
      dateQuery.createdAt = { ...dateQuery.createdAt, $lte: new Date(ending_date) };
    }

    const orders = await Order.find(dateQuery);
    const users = await User.countDocuments(dateQuery);
    const reviews = await Review.find({ ...dateQuery, is_active: true });

    const total_orders = orders.length;
    const total_sales = orders.reduce((sum, order) => sum + (order.order_amount || 0), 0);
    const total_ratings = reviews.length;
    const avg_ratings = total_ratings > 0 
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / total_ratings 
      : 0;

    return {
      total_orders,
      total_users: users,
      total_sales,
      total_ratings,
      avg_ratings
    };
  },

  getDashboardSales: async (_, { starting_date, ending_date }) => {
    const dateQuery = {};
    if (starting_date) {
      dateQuery.createdAt = { $gte: new Date(starting_date) };
    }
    if (ending_date) {
      dateQuery.createdAt = { ...dateQuery.createdAt, $lte: new Date(ending_date) };
    }

    const orders = await Order.find(dateQuery);
    const salesByDay = {};

    orders.forEach(order => {
      const day = order.createdAt.toISOString().split('T')[0];
      if (!salesByDay[day]) {
        salesByDay[day] = { day, amount: 0 };
      }
      salesByDay[day].amount += order.order_amount || 0;
    });

    return { orders: Object.values(salesByDay) };
  },

  getDashboardOrders: async (_, { starting_date, ending_date }) => {
    const dateQuery = {};
    if (starting_date) {
      dateQuery.createdAt = { $gte: new Date(starting_date) };
    }
    if (ending_date) {
      dateQuery.createdAt = { ...dateQuery.createdAt, $lte: new Date(ending_date) };
    }

    const orders = await Order.find(dateQuery);
    const ordersByDay = {};

    orders.forEach(order => {
      const day = order.createdAt.toISOString().split('T')[0];
      if (!ordersByDay[day]) {
        ordersByDay[day] = { day, count: 0 };
      }
      ordersByDay[day].count += 1;
    });

    return { orders: Object.values(ordersByDay) };
  },

  getDashboardData: async (_, { starting_date, ending_date }) => {
    const dateQuery = {};
    if (starting_date) {
      dateQuery.createdAt = { $gte: new Date(starting_date) };
    }
    if (ending_date) {
      dateQuery.createdAt = { ...dateQuery.createdAt, $lte: new Date(ending_date) };
    }

    const orders = await Order.find(dateQuery);
    const users = await User.countDocuments(dateQuery);

    const ordersByDay = {};
    let total_sales = 0;

    orders.forEach(order => {
      const day = order.createdAt.toISOString().split('T')[0];
      if (!ordersByDay[day]) {
        ordersByDay[day] = { day, count: 0, amount: 0 };
      }
      ordersByDay[day].count += 1;
      ordersByDay[day].amount += order.order_amount || 0;
      total_sales += order.order_amount || 0;
    });

    return {
      total_orders: orders.length,
      total_users: users,
      total_sales,
      orders: Object.values(ordersByDay)
    };
  },

  // Status queries
  getOrderStatuses: () => {
    return ['PENDING', 'ACCEPTED', 'PREPARING', 'PICKED', 'DELIVERED', 'CANCELLED'];
  },

  getPaymentStatuses: () => {
    return ['PENDING', 'PAID', 'FAILED'];
  }
};

module.exports = queries;
