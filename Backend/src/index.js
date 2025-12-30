require('dotenv').config();

const express = require('express');
const { createServer } = require('http');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { ApolloServerPluginDrainHttpServer } = require('@apollo/server/plugin/drainHttpServer');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const { WebSocketServer } = require('ws');
const { useServer } = require('graphql-ws/lib/use/ws');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const path = require('path');

const typeDefs = require('./graphql/typeDefs');
const resolvers = require('./graphql/resolvers');
const { getAuthContext, getWsAuthContext } = require('./middleware/auth');
const { pubsub } = require('./graphql/resolvers/subscriptions');

const PORT = process.env.PORT || 8000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/enatega_singlevendor';
const USE_MEMORY_DB = process.env.USE_MEMORY_DB === 'true';

async function connectToDatabase() {
  if (USE_MEMORY_DB) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    console.log('✅ Connected to in-memory MongoDB');
    return mongod;
  } else {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log('✅ Connected to MongoDB');
      return null;
    } catch (error) {
      console.error('❌ MongoDB connection error:', error.message);
      console.log('⚠️  Trying in-memory MongoDB...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log('✅ Connected to in-memory MongoDB (fallback)');
      return mongod;
    }
  }
}

async function seedInitialData() {
  const { Configuration, Admin, Category, Food, Option, Addon, Coupon, User, Rider } = require('./models');
  const bcrypt = require('bcryptjs');

  // Check if data already exists
  const existingConfig = await Configuration.findOne();
  if (existingConfig) {
    console.log('📦 Database already has data, skipping seed');
    return;
  }

  console.log('🌱 Seeding initial data...');

  // Create admin
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 12);
  await Admin.create({
    name: 'Admin',
    email: process.env.ADMIN_EMAIL || 'admin@enatega.com',
    password: adminPassword
  });

  // Create configuration
  await Configuration.create({
    order_id_prefix: 'ORD-',
    currency: 'USD',
    currency_symbol: '$',
    delivery_charges: 5,
    enable_email: false
  });

  // Create categories
  const categories = await Category.insertMany([
    { title: 'Burgers', description: 'Delicious burgers', img_menu: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400' },
    { title: 'Pizza', description: 'Fresh pizzas', img_menu: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400' },
    { title: 'Drinks', description: 'Refreshing beverages', img_menu: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400' },
    { title: 'Desserts', description: 'Sweet treats', img_menu: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400' }
  ]);

  // Create options
  const options = await Option.insertMany([
    { title: 'Extra Cheese', description: 'Add extra cheese', price: 1.50 },
    { title: 'Bacon', description: 'Add crispy bacon', price: 2.00 },
    { title: 'Jalapeños', description: 'Add spicy jalapeños', price: 0.75 }
  ]);

  // Create addons
  const addons = await Addon.insertMany([
    { 
      title: 'Toppings', 
      description: 'Choose your toppings', 
      options: options.map(o => o._id),
      quantity_minimum: 0,
      quantity_maximum: 3
    }
  ]);

  // Create foods
  await Food.insertMany([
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
      title: 'Margherita Pizza',
      description: 'Classic tomato sauce, mozzarella, and fresh basil',
      img_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
      category: categories[1]._id,
      variations: [
        { title: 'Small', price: 12.99, discounted: 0, addons: [addons[0]._id] },
        { title: 'Large', price: 18.99, discounted: 16.99, addons: [addons[0]._id] }
      ],
      stock: 60
    },
    {
      title: 'Coca Cola',
      description: 'Classic refreshing cola',
      img_url: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400',
      category: categories[2]._id,
      variations: [
        { title: 'Can', price: 1.99, discounted: 0, addons: [] },
        { title: 'Bottle', price: 2.49, discounted: 0, addons: [] }
      ],
      stock: 200
    },
    {
      title: 'Chocolate Brownie',
      description: 'Rich chocolate brownie with vanilla ice cream',
      img_url: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400',
      category: categories[3]._id,
      variations: [
        { title: 'Single', price: 5.99, discounted: 4.99, addons: [] }
      ],
      stock: 40
    }
  ]);

  // Create sample user
  const userPassword = await bcrypt.hash('password123', 12);
  await User.create({
    name: 'John Doe',
    email: 'john@example.com',
    password: userPassword,
    phone: '+1234567890',
    addresses: [{
      label: 'Home',
      delivery_address: '123 Main Street, New York, NY 10001',
      details: 'Apartment 4B',
      longitude: '-73.935242',
      latitude: '40.730610',
      selected: true
    }]
  });

  // Create sample rider
  const riderPassword = await bcrypt.hash('rider123', 12);
  await Rider.create({
    name: 'Mike Johnson',
    username: 'mike',
    password: riderPassword,
    phone: '+1234567891',
    available: true
  });

  // Create coupons
  await Coupon.insertMany([
    { code: 'WELCOME10', discount: 10, enabled: true },
    { code: 'SAVE20', discount: 20, enabled: true }
  ]);

  console.log('✅ Initial data seeded');
  console.log('📋 Admin: admin@enatega.com / admin123');
  console.log('📋 User: john@example.com / password123');
  console.log('📋 Rider: mike / rider123');
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);

  // Create executable schema
  const schema = makeExecutableSchema({ typeDefs, resolvers });

  // Create WebSocket server for subscriptions
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql',
  });

  const serverCleanup = useServer(
    {
      schema,
      context: async (ctx) => {
        const authContext = getWsAuthContext(ctx.connectionParams);
        return { ...authContext, pubsub };
      },
    },
    wsServer
  );

  // Create Apollo Server
  const server = new ApolloServer({
    schema,
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            },
          };
        },
      },
    ],
  });

  await server.start();

  // Middleware
  app.use(cors({
    origin: '*',
    credentials: true
  }));
  
  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

  // Serve static files
  app.use('/assets', express.static(path.join(__dirname, '../assets')));

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // GraphQL endpoint
  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => {
        const authContext = getAuthContext(req);
        return { ...authContext, pubsub };
      },
    })
  );

  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      message: 'Enatega Single Vendor Backend API',
      graphql: '/graphql',
      health: '/health',
      documentation: 'https://enatega.com/singlevendor-documentation/'
    });
  });

  // Connect to MongoDB
  await connectToDatabase();
  
  // Seed initial data
  await seedInitialData();

  // Start server
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server ready at http://0.0.0.0:${PORT}`);
    console.log(`🚀 GraphQL endpoint at http://0.0.0.0:${PORT}/graphql`);
    console.log(`🚀 WebSocket subscriptions at ws://0.0.0.0:${PORT}/graphql`);
  });
}

startServer().catch(console.error);
