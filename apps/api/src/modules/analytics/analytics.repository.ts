// analytics repository — Mongoose aggregation queries for the Analytics module.
import { Order, Product, User, Review, Inventory } from '../../models';

export const analyticsRepository = {
  countOrders: () => Order.countDocuments(),
  countCustomers: () => User.countDocuments({ role: 'customer' }),
  countProducts: () => Product.countDocuments(),
  countPendingReviews: () => Review.countDocuments({ status: 'pending' }),
  countLowStock: (threshold: number) => Inventory.countDocuments({ quantity: { $lte: threshold } }),
  newCustomersSince: (date: Date) => User.countDocuments({ role: 'customer', createdAt: { $gte: date } }),

  revenueSince(date: Date) {
    return Order.aggregate([
      { $match: { createdAt: { $gte: date }, status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]);
  },

  salesOverTime(date: Date) {
    return Order.aggregate([
      { $match: { createdAt: { $gte: date }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
  },

  ordersByStatus() {
    return Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  },

  topProducts(date: Date, limit = 5) {
    return Order.aggregate([
      { $match: { createdAt: { $gte: date }, status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.variant',
          quantitySold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.quantity', '$items.priceAtPurchase'] } },
        },
      },
      { $sort: { quantitySold: -1 } },
      { $limit: limit },
      { $lookup: { from: 'productvariants', localField: '_id', foreignField: '_id', as: 'variant' } },
      { $unwind: '$variant' },
      { $lookup: { from: 'products', localField: 'variant.product', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          variantId: '$_id',
          sku: '$variant.sku',
          productName: '$product.name',
          quantitySold: 1,
          revenue: 1,
        },
      },
    ]);
  },

  recentOrders(limit = 5) {
    return Order.find().sort('-createdAt').limit(limit).populate('user', 'name email');
  },
};
