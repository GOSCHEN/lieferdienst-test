const typeDefs = `#graphql
  scalar Date

  type Address {
    _id: ID
    label: String
    delivery_address: String
    details: String
    longitude: String
    latitude: String
    selected: Boolean
  }

  type User {
    _id: ID!
    name: String
    email: String
    phone: String
    addresses: [Address]
    notificationToken: String
    is_active: Boolean
    is_order_notification: Boolean
    is_offer_notification: Boolean
    push_token: String
  }

  type Location {
    latitude: String
    longitude: String
  }

  type Rider {
    _id: ID!
    name: String
    username: String
    password: String
    phone: String
    available: Boolean
    location: Location
  }

  type Category {
    _id: ID!
    title: String
    description: String
    img_menu: String
  }

  type Option {
    _id: ID!
    title: String
    description: String
    price: Float
  }

  type Addon {
    _id: ID!
    title: String
    description: String
    options: [Option]
    quantity_minimum: Int
    quantity_maximum: Int
    is_active: Boolean
  }

  type Variation {
    _id: ID!
    title: String
    price: Float
    discounted: Float
    addons: [Addon]
  }

  type Food {
    _id: ID!
    title: String
    description: String
    img_url: String
    category: Category
    variations: [Variation]
    stock: Int
    tag: String
    is_active: Boolean
  }

  type OrderItemAddonOption {
    _id: ID
    title: String
    description: String
    price: Float
  }

  type OrderItemAddon {
    _id: ID
    title: String
    description: String
    quantity_minimum: Int
    quantity_maximum: Int
    options: [OrderItemAddonOption]
  }

  type OrderItemVariation {
    _id: ID
    title: String
    price: Float
    discounted: Float
  }

  type OrderItem {
    _id: ID
    food: Food
    variation: OrderItemVariation
    addons: [OrderItemAddon]
    quantity: Int
  }

  type DeliveryAddress {
    label: String
    delivery_address: String
    details: String
    longitude: String
    latitude: String
  }

  type StatusQueue {
    pending: Date
    preparing: Date
    picked: Date
    delivered: Date
    cancelled: Date
  }

  type Review {
    _id: ID!
    order: Order
    rating: Int
    description: String
    is_active: Boolean
    createdAt: Date
    updatedAt: Date
  }

  type Order {
    _id: ID!
    order_id: String
    user: User
    rider: Rider
    items: [OrderItem]
    delivery_address: DeliveryAddress
    delivery_charges: Float
    order_amount: Float
    paid_amount: Float
    payment_method: String
    payment_status: String
    order_status: String
    status_queue: StatusQueue
    reason: String
    status: Boolean
    review: Review
    createdAt: Date
    updatedAt: Date
  }

  type Coupon {
    _id: ID!
    code: String
    discount: Float
    enabled: Boolean
  }

  type Configuration {
    _id: ID!
    order_id_prefix: String
    email: String
    password: String
    enable_email: Boolean
    client_id: String
    client_secret: String
    sandbox: Boolean
    publishable_key: String
    secret_key: String
    delivery_charges: Float
    currency: String
    currency_symbol: String
    mongodb_url: String
  }

  type AuthPayload {
    userId: ID!
    token: String!
    tokenExpiration: Int
    name: String
    email: String
    phone: String
    is_active: Boolean
    notificationToken: String
  }

  type AdminAuthPayload {
    userId: ID!
    token: String!
    name: String
    email: String
  }

  type RiderAuthPayload {
    userId: ID!
    token: String!
  }

  type DashboardTotal {
    total_orders: Int
    total_users: Int
    total_sales: Float
    total_ratings: Int
    avg_ratings: Float
  }

  type DashboardOrderData {
    day: String
    count: Int
    amount: Float
  }

  type DashboardSales {
    orders: [DashboardOrderData]
  }

  type DashboardOrders {
    orders: [DashboardOrderData]
  }

  type DashboardData {
    total_orders: Int
    total_users: Int
    total_sales: Float
    orders: [DashboardOrderData]
  }

  type ResetPasswordResult {
    result: Boolean
  }

  type OrderSubscriptionPayload {
    order: Order
    origin: String
  }

  type OrderStatusSubscriptionPayload {
    userId: String
    origin: String
    order: Order
  }

  type RiderSubscriptionPayload {
    userId: String
    origin: String
    order: Order
  }

  type UnassignedOrderPayload {
    userId: String
    origin: String
    order: Order
  }

  input AddressInput {
    _id: ID
    label: String
    delivery_address: String!
    details: String
    longitude: String!
    latitude: String!
    selected: Boolean
  }

  input UserInput {
    facebookId: String
    phone: String
    email: String
    password: String
    name: String
    notificationToken: String
    appleId: String
  }

  input UpdateUserInput {
    name: String!
    phone: String!
    is_active: Boolean!
  }

  input RiderInput {
    _id: ID
    name: String!
    username: String!
    password: String
    phone: String
  }

  input OptionInput {
    _id: ID
    title: String!
    description: String
    price: Float!
  }

  input AddonInput {
    _id: ID
    title: String!
    description: String
    options: [ID]
    quantity_minimum: Int
    quantity_maximum: Int
  }

  input VariationInput {
    _id: ID
    title: String!
    price: Float!
    discounted: Float
    addons: [ID]
  }

  input FoodInput {
    _id: ID
    title: String!
    description: String
    img_url: String
    category: ID!
    variations: [VariationInput]!
    stock: Int
    tag: String
  }

  input CategoryInput {
    _id: ID
    title: String!
    description: String
    img_menu: String
  }

  input OrderItemAddonOptionInput {
    _id: ID
    title: String
    description: String
    price: Float
  }

  input OrderItemAddonInput {
    _id: ID
    title: String
    description: String
    quantity_minimum: Int
    quantity_maximum: Int
    options: [OrderItemAddonOptionInput]
  }

  input OrderItemVariationInput {
    _id: ID
    title: String
    price: Float
    discounted: Float
  }

  input OrderInput {
    food: ID!
    variation: OrderItemVariationInput!
    addons: [OrderItemAddonInput]
    quantity: Int!
  }

  input CouponInput {
    _id: ID
    code: String!
    discount: Float!
    enabled: Boolean
  }

  input OrderConfigurationInput {
    order_id_prefix: String!
  }

  input EmailConfigurationInput {
    email: String!
    password: String!
    enable_email: Boolean!
  }

  input MongoConfigurationInput {
    mongodb_url: String!
  }

  input PaypalConfigurationInput {
    client_id: String!
    client_secret: String!
    sandbox: Boolean!
  }

  input StripeConfigurationInput {
    publishable_key: String!
    secret_key: String!
  }

  input DeliveryConfigurationInput {
    delivery_charges: Float!
  }

  input CurrencyConfigurationInput {
    currency: String!
    currency_symbol: String!
  }

  input ReviewInput {
    orderId: String!
    rating: Int!
    description: String
  }

  type Query {
    # Food queries
    foods(page: Int): [Food]
    foodByCategory(category: String!, onSale: Boolean, inStock: Boolean, min: Float, max: Float, search: String): [Food]
    foodByIds(ids: [String!]!): [Food]

    # Category queries
    categories: [Category]
    allCategories(page: Int): [Category]

    # User queries
    users(page: Int): [User]
    profile: User

    # Rider queries
    riders: [Rider]
    rider(id: String): Rider
    availableRiders: [Rider]

    # Order queries
    orders(offset: Int): [Order]
    allOrders(page: Int, rows: Int, search: String): [Order]
    order(id: String!): Order
    assignedOrders(id: String): [Order]
    unassignedOrders: [Order]
    orderCount: Int

    # Configuration queries
    configuration: Configuration

    # Option queries
    options: [Option]
    allOptions(page: Int): [Option]

    # Addon queries
    addons: [Addon]
    allAddons(page: Int): [Addon]

    # Coupon queries
    coupons: [Coupon]

    # Review queries
    allReviews(offset: Int): [Review]

    # Dashboard queries
    getDashboardTotal(starting_date: String, ending_date: String): DashboardTotal
    getDashboardSales(starting_date: String, ending_date: String): DashboardSales
    getDashboardOrders(starting_date: String, ending_date: String): DashboardOrders
    getDashboardData(starting_date: String, ending_date: String): DashboardData

    # Status queries
    getOrderStatuses: [String]
    getPaymentStatuses: [String]
  }

  type Mutation {
    # Auth mutations
    login(facebookId: String, email: String, password: String, type: String!, appleId: String, name: String, notificationToken: String): AuthPayload
    adminLogin(email: String!, password: String!): AdminAuthPayload
    riderLogin(username: String, password: String, notificationToken: String): RiderAuthPayload

    # User mutations
    createUser(userInput: UserInput): AuthPayload
    updateUser(updateUserInput: UpdateUserInput): User
    updateNotificationStatus(offerNotification: Boolean!, orderNotification: Boolean!): User
    pushToken(token: String!): User
    uploadToken(pushToken: String!): User
    changePassword(oldPassword: String!, newPassword: String!): Boolean
    forgotPassword(email: String!): ResetPasswordResult
    resetPassword(password: String!, token: String!): ResetPasswordResult

    # Address mutations
    createAddress(addressInput: AddressInput!): User
    editAddress(addressInput: AddressInput!): Address
    deleteAddress(id: ID!): User
    selectAddress(id: String!): User

    # Food mutations
    createFood(foodInput: FoodInput!): Food
    editFood(foodInput: FoodInput!): Food
    deleteFood(id: String!): Food

    # Category mutations
    createCategory(category: CategoryInput): Category
    editCategory(category: CategoryInput): Category
    deleteCategory(id: String!): Category

    # Rider mutations
    createRider(riderInput: RiderInput!): Rider
    editRider(riderInput: RiderInput!): Rider
    deleteRider(id: String!): Rider
    toggleAvailablity(id: String): Rider
    updateRiderLocation(latitude: String!, longitude: String!): Rider

    # Order mutations
    placeOrder(orderInput: [OrderInput!]!, paymentMethod: String!, couponCode: String, address: AddressInput!): Order
    updateOrderStatus(id: String!, status: String!, reason: String): Order
    updateOrderStatusRider(id: String!, status: String!): Order
    updatePaymentStatus(id: String!, status: String!): Order
    assignRider(id: String!, riderId: String!): Order
    assignOrder(id: String!): Order
    updateStatus(id: String!, status: Boolean!, reason: String): Order

    # Option mutations
    createOptions(optionInput: [OptionInput]): [Option]
    editOption(optionInput: OptionInput): Option
    deleteOption(id: String!): Boolean

    # Addon mutations
    createAddons(addonInput: [AddonInput]): [Addon]
    editAddon(addonInput: AddonInput): Addon
    deleteAddon(id: String!): Boolean

    # Coupon mutations
    createCoupon(couponInput: CouponInput!): Coupon
    editCoupon(couponInput: CouponInput!): Coupon
    deleteCoupon(id: String!): Boolean
    coupon(coupon: String!): Coupon

    # Review mutations
    reviewOrder(reviewInput: ReviewInput!): Order

    # Configuration mutations
    saveOrderConfiguration(configurationInput: OrderConfigurationInput!): Configuration
    saveEmailConfiguration(configurationInput: EmailConfigurationInput!): Configuration
    saveMongoConfiguration(configurationInput: MongoConfigurationInput!): Configuration
    savePaypalConfiguration(configurationInput: PaypalConfigurationInput!): Configuration
    saveStripeConfiguration(configurationInput: StripeConfigurationInput!): Configuration
    saveDeliveryConfiguration(configurationInput: DeliveryConfigurationInput!): Configuration
    saveCurrencyConfiguration(configurationInput: CurrencyConfigurationInput!): Configuration

    # Notification mutations
    sendNotificationUser(notificationTitle: String, notificationBody: String!): Boolean
  }

  type Subscription {
    subscribePlaceOrder: OrderSubscriptionPayload
    orderStatusChanged(userId: String!): OrderStatusSubscriptionPayload
    subscriptionAssignRider(riderId: String!): RiderSubscriptionPayload
    unassignedOrder: UnassignedOrderPayload
    subscriptionRiderLocation(riderId: String!): Rider
  }
`;

module.exports = typeDefs;
