const mongoose = require('mongoose');
const Bid = require('../models/Bid');
const Product = require('../models/Product');
const Order = require('../models/Order');
const TraderProfile = require('../models/TraderProfile');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { analyzeBidActivity } = require('../services/fraudDetectionService');
const { sendNotification } = require('../services/notificationService');
const { logAudit } = require('../middleware/auditLogger');

/**
 * Buyer Dashboard Summary (Section 13)
 * Provides procurement analytics, matched produce, active bids, and outbid alerts.
 */
const getDashboard = async (req, res, next) => {
  try {
    const buyerId = req.user._id;

    // 1. Fetch buyer's profile to understand preferred crops & categories
    const buyerProfile = await TraderProfile.findOne({ userId: buyerId });
    const preferredCrops = buyerProfile?.preferredCrops || ['Tomato', 'Onion', 'Potato', 'Wheat'];
    const buyingCategories = buyerProfile?.buyingCategories || ['Vegetables', 'Fruits', 'Grains'];

    // 2. Fetch buyer's bids
    const allBids = await Bid.find({ traderId: buyerId }).populate('productId');
    const activeBids = allBids.filter(
      (b) => b.status === 'WINNING' || b.status === 'ACTIVE'
    );
    const outbidBids = allBids.filter((b) => b.status === 'OUTBID');
    const wonBids = allBids.filter((b) => b.status === 'ACCEPTED');
    const lostBids = allBids.filter((b) => b.status === 'CLOSED');

    // 3. Fetch orders
    const orders = await Order.find({ buyerId })
      .populate('productId', 'title category images unit qualityGrade')
      .populate('farmerId', 'name mobile trustScore')
      .sort({ createdAt: -1 });

    const totalSpent = orders
      .filter((o) => o.paymentStatus === 'PAID')
      .reduce((sum, o) => sum + o.finalAmount, 0);

    const pendingPaymentOrders = orders.filter((o) => o.paymentStatus === 'PENDING_PAYMENT');

    // 4. "Matched Produce" - Recommended for you based on preferred crops
    const matchedProducts = await Product.find({
      status: { $in: ['APPROVED', 'LIVE', 'BIDDING'] },
      $or: [
        { category: { $in: buyingCategories } },
        { title: { $regex: preferredCrops.join('|'), $options: 'i' } },
      ],
    })
      .populate('farmerId', 'name avatar trustScore')
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json(
      new ApiResponse(
        200,
        {
          metrics: {
            activeBidsCount: activeBids.length,
            outbidCount: outbidBids.length,
            wonBidsCount: wonBids.length,
            lostBidsCount: lostBids.length,
            totalBidsPlaced: allBids.length,
            ordersCount: orders.length,
            pendingPaymentOrdersCount: pendingPaymentOrders.length,
            totalPurchasesAmount: totalSpent,
          },
          matchedProducts,
          recentOrders: orders.slice(0, 5),
          recentBids: allBids.slice(-6).reverse(),
        },
        'Buyer dashboard data retrieved successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get Matched Produce for Buyer
 */
const getMatchedProduce = async (req, res, next) => {
  try {
    const buyerId = req.user._id;
    const buyerProfile = await TraderProfile.findOne({ userId: buyerId });

    const preferredCrops = buyerProfile?.preferredCrops || ['Tomato', 'Onion', 'Potato'];
    const buyingCategories = buyerProfile?.buyingCategories || ['Vegetables', 'Fruits'];

    const matchedProducts = await Product.find({
      status: { $in: ['APPROVED', 'LIVE', 'BIDDING'] },
      $or: [
        { category: { $in: buyingCategories } },
        { title: { $regex: preferredCrops.join('|'), $options: 'i' } },
      ],
    })
      .populate('farmerId', 'name avatar trustScore')
      .sort({ createdAt: -1 });

    res.status(200).json(
      new ApiResponse(200, matchedProducts, 'Matched produce retrieved.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get all bids placed by the buyer
 */
const getMyBids = async (req, res, next) => {
  try {
    const buyerId = req.user._id;
    const { status } = req.query;

    const query = { traderId: buyerId };
    if (status) query.status = status;

    const bids = await Bid.find(query)
      .populate({
        path: 'productId',
        populate: { path: 'farmerId', select: 'name mobile trustScore' },
      })
      .sort({ placedAt: -1 });

    res.status(200).json(new ApiResponse(200, bids, 'Buyer bids retrieved.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Get won bids (accepted by farmer)
 */
const getWonBids = async (req, res, next) => {
  try {
    const buyerId = req.user._id;

    const wonBids = await Bid.find({ traderId: buyerId, status: 'ACCEPTED' })
      .populate({
        path: 'productId',
        populate: { path: 'farmerId', select: 'name mobile trustScore' },
      })
      .sort({ updatedAt: -1 });

    res.status(200).json(new ApiResponse(200, wonBids, 'Won bids retrieved.'));
  } catch (error) {
    next(error);
  }
};

/**
 * REST endpoint for placing bid (Fallback to Socket)
 */
const placeBidRest = async (req, res, next) => {
  try {
    const buyer = req.user;
    const { productId, bidAmount } = req.body;

    if (!productId || !bidAmount) {
      return next(new ApiError(400, 'Product ID and bid amount are required.'));
    }

    const product = await Product.findById(productId).populate('farmerId');
    if (!product) {
      return next(new ApiError(404, 'Product listing not found.'));
    }

    const now = new Date();
    const isApproved = ['APPROVED', 'LIVE', 'BIDDING'].includes(product.status);
    const isBeforeDeadline = now <= new Date(product.bidEndDate);

    if (!isApproved || !isBeforeDeadline) {
      return next(new ApiError(400, 'Bidding is currently closed or expired for this listing.'));
    }

    const numericBid = Number(bidAmount);
    if (isNaN(numericBid) || numericBid <= 0) {
      return next(new ApiError(400, 'Invalid bid amount entered.'));
    }

    if (numericBid < product.minBidPrice) {
      return next(
        new ApiError(
          400,
          `Bid must be at least the reserve price of ₹${product.minBidPrice}/${product.unit}.`
        )
      );
    }

    const currentHighest = product.currentHighestBid || 0;
    if (numericBid <= currentHighest) {
      return next(
        new ApiError(
          400,
          `Bid must be higher than current highest bid of ₹${currentHighest}/${product.unit}.`
        )
      );
    }

    // Fraud detection with Auction Guardian
    const fraudAnalysis = await analyzeBidActivity({
      product,
      trader: buyer,
      bidAmount: numericBid,
      ipAddress: req.ip || '127.0.0.1',
    });

    if (fraudAnalysis.severity === 'CRITICAL') {
      return next(new ApiError(400, fraudAnalysis.flags[0] || 'Bid rejected by security checks.'));
    }

    // Concurrency Guard: Atomic update of highest bid on Product
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: productId,
        status: { $in: ['APPROVED', 'LIVE', 'BIDDING'] },
        bidEndDate: { $gte: now },
        currentHighestBid: { $lt: numericBid },
      },
      {
        $set: {
          currentHighestBid: numericBid,
          highestBidderId: buyer._id,
          status: 'BIDDING',
        },
        $inc: { bidsCount: 1 },
      },
      { new: true }
    ).populate('farmerId');

    if (!updatedProduct) {
      return next(
        new ApiError(400, 'Bid rejected: Another buyer just placed a higher or equal bid, or auction has ended.')
      );
    }

    const previousHighestBidderId = product.highestBidderId;
    const totalBidAmount = Math.round(numericBid * product.quantity);

    // Mark previous winning bids as OUTBID
    await Bid.updateMany(
      { productId: product._id, status: 'WINNING' },
      { $set: { status: 'OUTBID' } }
    );

    // Create new winning bid record
    const newBid = await Bid.create({
      productId: product._id,
      traderId: buyer._id,
      bidAmount: numericBid,
      totalBidAmount,
      status: 'WINNING',
      placedAt: new Date(),
      ipAddress: req.ip || '127.0.0.1',
    });

    // Alert previous bidder
    if (previousHighestBidderId && previousHighestBidderId.toString() !== buyer._id.toString()) {
      sendNotification({
        userId: previousHighestBidderId,
        type: 'BID',
        title: 'You Have Been Outbid!',
        message: `A higher bid of ₹${numericBid}/${product.unit} was placed on ${product.title}. Tap to raise your bid!`,
        link: `/marketplace/${product._id}`,
      });
    }

    // Notify Farmer
    sendNotification({
      userId: product.farmerId._id,
      type: 'BID',
      title: `New Bid on ${product.title}`,
      message: `${buyer.name} placed a bid of ₹${numericBid}/${product.unit} (Total: ₹${totalBidAmount.toLocaleString('en-IN')}).`,
      link: `/farmer/products/${product._id}/bids`,
    });

    await logAudit({
      userId: buyer._id,
      userRole: buyer.role,
      action: 'BID_SUBMITTED',
      entityType: 'Bid',
      entityId: newBid._id,
      details: {
        productId: product._id,
        productTitle: product.title,
        bidAmount: numericBid,
      },
    });

    res.status(201).json(
      new ApiResponse(201, { bid: newBid, currentHighestBid: numericBid }, 'Bid placed successfully.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getMatchedProduce,
  getMyBids,
  getWonBids,
  placeBidRest,
};
