# Enatega Single Vendor Backend

This is the backend API for the Enatega Single Vendor Food Delivery Solution. It provides a GraphQL API with real-time subscriptions for the Admin Dashboard, Customer App, and Rider App.

## Features

- **GraphQL API** - Full GraphQL implementation with queries, mutations, and subscriptions
- **Real-time Updates** - WebSocket subscriptions for order status, rider location, etc.
- **Authentication** - JWT-based authentication for users, riders, and admins
- **MongoDB** - Mongoose ODM for data persistence
- **CORS Enabled** - Cross-origin requests supported

## Prerequisites

- Node.js 14.x or higher
- MongoDB 4.x or higher
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Copy the environment file and configure:
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` - Admin credentials

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Seed Database
```bash
npm run seed
```

## API Endpoints

- **GraphQL**: `http://localhost:8000/graphql`
- **WebSocket**: `ws://localhost:8000/graphql`
- **Health Check**: `http://localhost:8000/health`

## Test Credentials (after seeding)

| Role | Email/Username | Password |
|------|---------------|----------|
| Admin | admin@enatega.com | admin123 |
| User | john@example.com | password123 |
| Rider | mike | rider123 |
| Rider | sarah | rider123 |

## Coupon Codes

- `WELCOME10` - 10% discount
- `SAVE20` - 20% discount
- `FREESHIP` - $5 off (covers delivery)

## GraphQL Schema

### Queries
- `foods`, `foodByCategory`, `foodByIds` - Food items
- `categories`, `allCategories` - Food categories
- `users`, `profile` - User management
- `riders`, `rider`, `availableRiders` - Rider management
- `orders`, `allOrders`, `order` - Order management
- `configuration` - System configuration
- `options`, `addons`, `coupons` - Menu customization
- `getDashboardTotal`, `getDashboardSales`, `getDashboardOrders` - Analytics

### Mutations
- Authentication: `login`, `adminLogin`, `riderLogin`, `createUser`
- User: `updateUser`, `createAddress`, `editAddress`, `deleteAddress`
- Food: `createFood`, `editFood`, `deleteFood`
- Category: `createCategory`, `editCategory`, `deleteCategory`
- Order: `placeOrder`, `updateOrderStatus`, `assignRider`
- Configuration: `saveOrderConfiguration`, `saveCurrencyConfiguration`, etc.

### Subscriptions
- `subscribePlaceOrder` - New order notifications
- `orderStatusChanged` - Order status updates
- `subscriptionAssignRider` - Rider assignment notifications
- `unassignedOrder` - Unassigned order notifications
- `subscriptionRiderLocation` - Real-time rider location

## Project Structure

```
Backend/
├── src/
│   ├── graphql/
│   │   ├── resolvers/
│   │   │   ├── queries.js
│   │   │   ├── mutations.js
│   │   │   ├── subscriptions.js
│   │   │   └── index.js
│   │   └── typeDefs/
│   │       └── index.js
│   ├── helpers/
│   │   └── seed.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Rider.js
│   │   ├── Category.js
│   │   ├── Food.js
│   │   ├── Order.js
│   │   └── ...
│   └── index.js
├── assets/
├── .env
├── .env.example
└── package.json
```

## Connecting Frontend Apps

Update the environment files in each frontend app to point to this backend:

### Admin Dashboard (.env)
```
REACT_APP_SERVER_URL=http://localhost:8000/graphql
REACT_APP_WS_SERVER_URL=ws://localhost:8000/graphql
```

### CustomerApp (environment.js)
```javascript
GRAPHQL_URL: "http://localhost:8000/graphql",
WS_GRAPHQL_URL: "ws://localhost:8000/graphql",
SERVER_URL: "http://localhost:8000/",
```

### RiderApp (environment.js)
```javascript
GRAPHQL_URL: "http://localhost:8000/graphql",
WS_GRAPHQL_URL: "ws://localhost:8000/graphql",
```

## License

MIT
