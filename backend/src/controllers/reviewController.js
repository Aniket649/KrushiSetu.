const Review = require('../models/Review');
const Order = require('../models/Order');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { recalculateTrustScore } = require('../services/trustScoreService');
const { logAudit } = require('../middleware/auditLogger');

/**
 * Submit Mutual Rating & Review for an Order
 */
const createReview = async (req, res, next) => {
  try {
    const reviewerId = req.user._id;
    const { orderId, rating, comment, aspects } = req.body;

    if (!orderId || !rating || !comment) {
      return next(new ApiError(400, 'Order ID, rating (1-5), and review comment are required.'));
    }

    const order = await Order.findById(orderId).populate('productId');
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    // Determine who is being reviewed (Farmer <-> Buyer)
    let revieweeId;
    if (order.farmerId.toString() === reviewerId.toString()) {
      revieweeId = order.buyerId;
      order.farmerRated = true;
    } else if (order.buyerId.toString() === reviewerId.toString()) {
      revieweeId = order.farmerId;
      order.buyerRated = true;
    } else {
      return next(new ApiError(403, 'Only participants of this transaction can leave a review.'));
    }

    // Check for duplicate review
    const existing = await Review.findOne({ orderId, reviewerId });
    if (existing) {
      return next(new ApiError(400, 'You have already submitted a review for this transaction.'));
    }

    const review = await Review.create({
      orderId,
      reviewerId,
      revieweeId,
      productId: order.productId?._id,
      rating: Number(rating),
      comment,
      aspects: aspects || {
        productQuality: 5,
        communication: 5,
        deliveryPunctuality: 5,
        paymentPromptness: 5,
      },
    });

    await order.save();

    // Recalculate reviewee's trust score
    await recalculateTrustScore(revieweeId);

    await logAudit({
      userId: reviewerId,
      userRole: req.user.role,
      action: 'REVIEW_SUBMITTED',
      entityType: 'Review',
      entityId: review._id,
      details: { orderId, rating, revieweeId },
    });

    res.status(201).json(new ApiResponse(201, review, 'Review submitted successfully.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Get reviews for a specific user or product
 */
const getUserReviews = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const reviews = await Review.find({ revieweeId: userId })
      .populate('reviewerId', 'name avatar role')
      .populate('productId', 'title category')
      .sort({ createdAt: -1 });

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 5.0;

    res.status(200).json(
      new ApiResponse(200, { reviews, avgRating: Number(avgRating.toFixed(1)), total: reviews.length }, 'Reviews retrieved.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getUserReviews,
};
