const { PubSub } = require('graphql-subscriptions');

const pubsub = new PubSub();

const subscriptions = {
  subscribePlaceOrder: {
    subscribe: () => pubsub.asyncIterator(['ORDER_PLACED'])
  },

  orderStatusChanged: {
    subscribe: (_, { userId }) => pubsub.asyncIterator([`ORDER_STATUS_${userId}`])
  },

  subscriptionAssignRider: {
    subscribe: (_, { riderId }) => pubsub.asyncIterator([`ASSIGN_RIDER_${riderId}`])
  },

  unassignedOrder: {
    subscribe: () => pubsub.asyncIterator(['UNASSIGNED_ORDER'])
  },

  subscriptionRiderLocation: {
    subscribe: (_, { riderId }) => pubsub.asyncIterator([`RIDER_LOCATION_${riderId}`])
  }
};

module.exports = { subscriptions, pubsub };
