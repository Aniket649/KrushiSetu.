const CustomerProfile = require('../models/CustomerProfile');
const Product = require('../models/Product');
const Order = require('../models/Order');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

/**
 * Get Customer Dashboard Overview
 */
const getCustomerDashboard = async (req, res, next) => {
  try {
    const customerId = req.user._id;

    const [profile, recentOrders, freshProduce] = await Promise.all([
      CustomerProfile.findOne({ userId: customerId }).populate('cartItems.productId wishlist'),
      Order.find({ buyerId: customerId })
        .populate('productId', 'title category images unit qualityGrade')
        .populate('farmerId', 'name mobile trustScore')
        .sort({ createdAt: -1 })
        .limit(5),
      Product.find({ status: { $in: ['APPROVED', 'LIVE', 'BIDDING'] } })
        .populate('farmerId', 'name mobile trustScore location')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const totalOrders = await Order.countDocuments({ buyerId: customerId });
    const activeOrders = await Order.countDocuments({
      buyerId: customerId,
      orderStatus: { $in: ['PENDING_PAYMENT', 'PAID', 'CONFIRMED', 'DISPATCHED', 'IN_TRANSIT'] },
    });

    res.status(200).json(
      new ApiResponse(
        200,
        {
          profile,
          recentOrders,
          freshProduce,
          stats: {
            totalOrders,
            activeOrders,
            cartCount: profile?.cartItems?.length || 0,
            wishlistCount: profile?.wishlist?.length || 0,
          },
        },
        'Customer dashboard data retrieved successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get Cart Items
 */
const getCart = async (req, res, next) => {
  try {
    const customerId = req.user._id;
    let profile = await CustomerProfile.findOne({ userId: customerId }).populate({
      path: 'cartItems.productId',
      populate: { path: 'farmerId', select: 'name mobile trustScore location' },
    });

    if (!profile) {
      profile = await CustomerProfile.create({ userId: customerId, cartItems: [] });
    }

    res.status(200).json(new ApiResponse(200, profile.cartItems || [], 'Cart retrieved successfully.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Sync / Update Cart Items
 */
const updateCart = async (req, res, next) => {
  try {
    const customerId = req.user._id;
    const { items } = req.body; // Array of { productId, quantity }

    let profile = await CustomerProfile.findOne({ userId: customerId });
    if (!profile) {
      profile = new CustomerProfile({ userId: customerId });
    }

    if (Array.isArray(items)) {
      profile.cartItems = items.map((it) => ({
        productId: it.productId?._id || it.productId,
        quantity: Math.max(1, Number(it.quantity) || 1),
        addedAt: new Date(),
      }));
    }

    await profile.save();

    const populated = await CustomerProfile.findById(profile._id).populate({
      path: 'cartItems.productId',
      populate: { path: 'farmerId', select: 'name mobile trustScore location' },
    });

    res.status(200).json(new ApiResponse(200, populated.cartItems, 'Cart updated successfully.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Add Single Item to Cart
 */
const addToCart = async (req, res, next) => {
  try {
    const customerId = req.user._id;
    const { productId, quantity = 1 } = req.body;

    if (!productId) return next(new ApiError(400, 'Product ID is required.'));

    let profile = await CustomerProfile.findOne({ userId: customerId });
    if (!profile) {
      profile = new CustomerProfile({ userId: customerId, cartItems: [] });
    }

    const existingIndex = profile.cartItems.findIndex(
      (it) => it.productId?.toString() === productId.toString()
    );

    if (existingIndex > -1) {
      profile.cartItems[existingIndex].quantity += Number(quantity);
    } else {
      profile.cartItems.push({ productId, quantity: Number(quantity) });
    }

    await profile.save();

    const populated = await CustomerProfile.findById(profile._id).populate({
      path: 'cartItems.productId',
      populate: { path: 'farmerId', select: 'name mobile trustScore location' },
    });

    res.status(200).json(new ApiResponse(200, populated.cartItems, 'Item added to cart.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Remove Item from Cart
 */
const removeFromCart = async (req, res, next) => {
  try {
    const customerId = req.user._id;
    const { productId } = req.params;

    const profile = await CustomerProfile.findOne({ userId: customerId });
    if (profile) {
      profile.cartItems = profile.cartItems.filter(
        (it) => it.productId?.toString() !== productId.toString()
      );
      await profile.save();
    }

    res.status(200).json(new ApiResponse(200, profile?.cartItems || [], 'Item removed from cart.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Clear Entire Cart
 */
const clearCart = async (req, res, next) => {
  try {
    const customerId = req.user._id;
    const profile = await CustomerProfile.findOne({ userId: customerId });
    if (profile) {
      profile.cartItems = [];
      await profile.save();
    }

    res.status(200).json(new ApiResponse(200, [], 'Cart cleared.'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomerDashboard,
  getCart,
  updateCart,
  addToCart,
  removeFromCart,
  clearCart,
};
