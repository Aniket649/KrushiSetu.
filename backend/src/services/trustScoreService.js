const User = require('../models/User');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Complaint = require('../models/Complaint');

/**
 * Trust Score Calculator (0 - 100)
 * Evaluates:
 * - Base score: 50
 * - Completed orders (+3 per order up to +30)
 * - Average star rating (>4.5 = +15, >4.0 = +10, etc.)
 * - Verified profile (+15)
 * - Complaints against user (-15 per valid complaint)
 */
const recalculateTrustScore = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return 85;

    let score = 50; // Base score

    // 1. Verification Bonus (+15 pts)
    if (user.isVerified) {
      score += 15;
    }

    // 2. Completed Orders (+3 pts per completed order, max 25)
    const completedOrders = await Order.countDocuments({
      $or: [{ farmerId: userId }, { buyerId: userId }],
      orderStatus: 'COMPLETED',
    });
    score += Math.min(25, completedOrders * 3);

    // 3. Reviews & Ratings (+/- 15 pts)
    const reviews = await Review.find({ revieweeId: userId });
    if (reviews.length > 0) {
      const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
      if (avgRating >= 4.5) score += 15;
      else if (avgRating >= 4.0) score += 10;
      else if (avgRating >= 3.0) score += 0;
      else score -= 15; // poor rating penalty
    } else {
      score += 10; // neutral initial rating
    }

    // 4. Complaints Penalty (-15 pts per upheld complaint)
    const complaintsCount = await Complaint.countDocuments({
      userId: { $ne: userId }, // Complaints lodged by OTHER users against this user
      status: { $in: ['RESOLVED', 'UNDER_REVIEW'] },
    });
    score -= complaintsCount * 15;

    // Clamp score between 10 and 100
    const finalScore = Math.max(10, Math.min(100, Math.round(score)));

    user.trustScore = finalScore;
    await user.save();

    return finalScore;
  } catch (error) {
    console.error('Error recalculating trust score:', error.message);
    return 85;
  }
};

module.exports = { recalculateTrustScore };
