require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Rider, Category, Food, Option, Addon, Coupon, Configuration, Admin } = require('../models');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/enatega_singlevendor';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Rider.deleteMany({}),
      Category.deleteMany({}),
      Food.deleteMany({}),
      Option.deleteMany({}),
      Addon.deleteMany({}),
      Coupon.deleteMany({}),
      Configuration.deleteMany({}),
      Admin.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // Create admin
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 12);
    await Admin.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL || 'admin@enatega.com',
      password: adminPassword
    });
    console.log('Created admin user');

    // Create configuration
    await Configuration.create({
      order_id_prefix: 'ORD-',
      currency: 'USD',
      currency_symbol: '$',
      delivery_charges: 5,
      enable_email: false
    });
    console.log('Created configuration');

    // Create categories
    const categories = await Category.insertMany([
      { title: 'Burgers', description: 'Delicious burgers', img_menu: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400' },
      { title: 'Pizza', description: 'Fresh pizzas', img_menu: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400' },
      { title: 'Drinks', description: 'Refreshing beverages', img_menu: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400' },
      { title: 'Desserts', description: 'Sweet treats', img_menu: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400' },
      { title: 'Salads', description: 'Fresh and healthy salads', img_menu: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400' }
    ]);
    console.log('Created categories');

    // Create options
    const options = await Option.insertMany([
      { title: 'Extra Cheese', description: 'Add extra cheese', price: 1.50 },
      { title: 'Bacon', description: 'Add crispy bacon', price: 2.00 },
      { title: 'Jalapeños', description: 'Add spicy jalapeños', price: 0.75 },
      { title: 'Mushrooms', description: 'Add fresh mushrooms', price: 1.00 },
      { title: 'Onions', description: 'Add caramelized onions', price: 0.50 },
      { title: 'Large', description: 'Upgrade to large size', price: 1.50 },
      { title: 'Extra Large', description: 'Upgrade to extra large', price: 2.50 }
    ]);
    console.log('Created options');

    // Create addons
    const addons = await Addon.insertMany([
      { 
        title: 'Toppings', 
        description: 'Choose your toppings', 
        options: [options[0]._id, options[1]._id, options[2]._id, options[3]._id, options[4]._id],
        quantity_minimum: 0,
        quantity_maximum: 5
      },
      { 
        title: 'Size', 
        description: 'Choose your size', 
        options: [options[5]._id, options[6]._id],
        quantity_minimum: 0,
        quantity_maximum: 1
      }
    ]);
    console.log('Created addons');

    // Create foods
    const foods = await Food.insertMany([
      // Burgers
      {
        title: 'Classic Burger',
        description: 'Juicy beef patty with lettuce, tomato, and special sauce',
        img_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
        category: categories[0]._id,
        variations: [
          { title: 'Single', price: 8.99, discounted: 0, addons: [addons[0]._id] },
          { title: 'Double', price: 12.99, discounted: 11.99, addons: [addons[0]._id] }
        ],
        stock: 100
      },
      {
        title: 'Cheese Burger',
        description: 'Classic burger with melted cheddar cheese',
        img_url: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400',
        category: categories[0]._id,
        variations: [
          { title: 'Single', price: 9.99, discounted: 0, addons: [addons[0]._id] },
          { title: 'Double', price: 13.99, discounted: 0, addons: [addons[0]._id] }
        ],
        stock: 80
      },
      {
        title: 'Veggie Burger',
        description: 'Plant-based patty with fresh vegetables',
        img_url: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400',
        category: categories[0]._id,
        variations: [
          { title: 'Regular', price: 10.99, discounted: 9.99, addons: [addons[0]._id] }
        ],
        stock: 50
      },
      // Pizza
      {
        title: 'Margherita Pizza',
        description: 'Classic tomato sauce, mozzarella, and fresh basil',
        img_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
        category: categories[1]._id,
        variations: [
          { title: 'Small (10")', price: 12.99, discounted: 0, addons: [addons[0]._id] },
          { title: 'Medium (12")', price: 15.99, discounted: 0, addons: [addons[0]._id] },
          { title: 'Large (14")', price: 18.99, discounted: 16.99, addons: [addons[0]._id] }
        ],
        stock: 60
      },
      {
        title: 'Pepperoni Pizza',
        description: 'Loaded with pepperoni and extra cheese',
        img_url: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400',
        category: categories[1]._id,
        variations: [
          { title: 'Small (10")', price: 14.99, discounted: 0, addons: [addons[0]._id] },
          { title: 'Medium (12")', price: 17.99, discounted: 0, addons: [addons[0]._id] },
          { title: 'Large (14")', price: 20.99, discounted: 0, addons: [addons[0]._id] }
        ],
        stock: 70
      },
      // Drinks
      {
        title: 'Coca Cola',
        description: 'Classic refreshing cola',
        img_url: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400',
        category: categories[2]._id,
        variations: [
          { title: 'Can (330ml)', price: 1.99, discounted: 0, addons: [] },
          { title: 'Bottle (500ml)', price: 2.49, discounted: 0, addons: [] }
        ],
        stock: 200
      },
      {
        title: 'Fresh Orange Juice',
        description: 'Freshly squeezed orange juice',
        img_url: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400',
        category: categories[2]._id,
        variations: [
          { title: 'Regular', price: 3.99, discounted: 0, addons: [addons[1]._id] },
          { title: 'Large', price: 4.99, discounted: 0, addons: [] }
        ],
        stock: 100
      },
      // Desserts
      {
        title: 'Chocolate Brownie',
        description: 'Rich chocolate brownie with vanilla ice cream',
        img_url: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400',
        category: categories[3]._id,
        variations: [
          { title: 'Single', price: 5.99, discounted: 4.99, addons: [] },
          { title: 'With Ice Cream', price: 7.99, discounted: 0, addons: [] }
        ],
        stock: 40
      },
      {
        title: 'Cheesecake',
        description: 'Creamy New York style cheesecake',
        img_url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400',
        category: categories[3]._id,
        variations: [
          { title: 'Slice', price: 6.99, discounted: 0, addons: [] }
        ],
        stock: 30
      },
      // Salads
      {
        title: 'Caesar Salad',
        description: 'Crisp romaine lettuce with Caesar dressing and croutons',
        img_url: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400',
        category: categories[4]._id,
        variations: [
          { title: 'Regular', price: 8.99, discounted: 0, addons: [addons[0]._id] },
          { title: 'With Grilled Chicken', price: 12.99, discounted: 11.99, addons: [addons[0]._id] }
        ],
        stock: 45
      }
    ]);
    console.log('Created foods');

    // Create sample user
    const userPassword = await bcrypt.hash('password123', 12);
    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: userPassword,
      phone: '+1234567890',
      addresses: [
        {
          label: 'Home',
          delivery_address: '123 Main Street, New York, NY 10001',
          details: 'Apartment 4B',
          longitude: '-73.935242',
          latitude: '40.730610',
          selected: true
        }
      ]
    });
    console.log('Created sample user');

    // Create sample riders
    const riderPassword = await bcrypt.hash('rider123', 12);
    await Rider.insertMany([
      {
        name: 'Mike Johnson',
        username: 'mike',
        password: riderPassword,
        phone: '+1234567891',
        available: true,
        location: { latitude: '40.730610', longitude: '-73.935242' }
      },
      {
        name: 'Sarah Williams',
        username: 'sarah',
        password: riderPassword,
        phone: '+1234567892',
        available: true,
        location: { latitude: '40.731610', longitude: '-73.936242' }
      }
    ]);
    console.log('Created sample riders');

    // Create coupons
    await Coupon.insertMany([
      { code: 'WELCOME10', discount: 10, enabled: true },
      { code: 'SAVE20', discount: 20, enabled: true },
      { code: 'FREESHIP', discount: 5, enabled: true }
    ]);
    console.log('Created coupons');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('Admin: admin@enatega.com / admin123');
    console.log('User: john@example.com / password123');
    console.log('Rider: mike / rider123');
    console.log('Rider: sarah / rider123');
    console.log('\n🎟️  Coupon Codes: WELCOME10, SAVE20, FREESHIP');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
