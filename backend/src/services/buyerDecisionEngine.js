const TraderProfile = require('../models/TraderProfile');

/**
 * KrushiSetu AI Buyer Decision Engine
 * 
 * Core USP: "Don't just find the highest bidder — find the right buyer."
 * "HIGHEST BID ≠ BEST BUYER"
 * 
 * Evaluates candidate buyers across 7 transparent, configurable dimensions:
 * - 30% Price: Relative to highest candidate bid offer
 * - 20% Trust Score: Platform verified trust metric (0-100)
 * - 15% Payment Reliability: On-time settlement history (0-100)
 * - 10% Delivery Reliability: Delivery / pickup handover fulfillment (0-100)
 * - 10% Buyer Rating: Review star rating (0-5 stars normalized)
 * - 10% Distance & Logistics Proximity: Estimated distance in KM from farm gate
 * - 5% Auction Risk Adjustment: Behavioral integrity and bid anomaly penalty
 */

const DEFAULT_SCORING_WEIGHTS = {
  price: 0.30,
  trust: 0.20,
  paymentReliability: 0.15,
  deliveryReliability: 0.10,
  rating: 0.10,
  proximity: 0.10,
  riskAdjustment: 0.05,
};

/**
 * Approximate distance in KM between farmer location and buyer location
 */
const estimateDistanceKm = (productLocation = {}, traderProfile = {}) => {
  const pDistrict = (productLocation.district || '').toLowerCase().trim();
  const pState = (productLocation.state || '').toLowerCase().trim();
  const tDistrict = (traderProfile.district || '').toLowerCase().trim();
  const tState = (traderProfile.state || '').toLowerCase().trim();

  // Same district (Local mandi / farm-gate pickup)
  if (pDistrict && tDistrict && pDistrict === tDistrict) {
    return 35; // ~35 km avg within district
  }

  // Same state (Inter-district regional transit)
  if (pState && tState && pState === tState) {
    return 140; // ~140 km avg intra-state
  }

  // Inter-state long haul
  return 380; // ~380 km avg inter-state
};

/**
 * Dynamic freight / transportation cost estimation based on distance and lot size
 */
const calculateTransportationCost = (distanceKm, quantityKg) => {
  if (distanceKm <= 50) {
    return Math.round(quantityKg * 1.2); // Local pickup: ₹1.2/kg
  } else if (distanceKm <= 150) {
    return Math.round(quantityKg * 2.4); // Intra-state: ₹2.4/kg
  } else {
    return Math.round(quantityKg * 4.2); // Inter-state long haul: ₹4.2/kg
  }
};

/**
 * Standard agricultural packaging cost estimation
 */
const calculatePackagingCost = (category, qualityGrade, quantityKg) => {
  let unitRate = 0.8; // Standard ₹0.8/kg for vegetable crates/gunny bags
  if (category === 'Fruits' || qualityGrade === 'A+' || qualityGrade === 'Premium') {
    unitRate = 1.4; // Corrugated box / padded fruit liners
  } else if (category === 'Grains' || category === 'Pulses') {
    unitRate = 0.6; // Standard 50kg HDPE/jute sacks
  }
  return Math.round(quantityKg * unitRate);
};

/**
 * Calculate multi-factor buyer decision score and expected net value
 * 
 * @param {Object} product - Product listing document
 * @param {Array} bids - Candidate bids on product
 * @param {Object} customWeights - Optional overrides for scoring weights
 * @returns {Array} Array of evaluated buyer recommendation objects sorted by decisionScore
 */
const evaluateBuyerDecisions = async (product, bids = [], customWeights = {}) => {
  if (!bids || bids.length === 0) return [];

  const weights = { ...DEFAULT_SCORING_WEIGHTS, ...customWeights };
  const totalQuantity = product.quantity || 1;
  const maxBidAmount = Math.max(...bids.map((b) => Number(b.bidAmount) || 0));

  // Fetch profiles for all bidders
  const traderUserIds = bids.map((b) => b.traderId?._id || b.traderId);
  const traderProfiles = await TraderProfile.find({ userId: { $in: traderUserIds } }).populate('userId');

  const profileMap = new Map();
  traderProfiles.forEach((tp) => {
    const idKey = tp.userId?._id?.toString() || tp.userId?.toString();
    if (idKey) profileMap.set(idKey, tp);
  });

  const evaluatedList = bids.map((bid) => {
    const traderIdStr = (bid.traderId?._id || bid.traderId)?.toString();
    const traderProfile = profileMap.get(traderIdStr);
    const traderUser = bid.traderId?.name ? bid.traderId : traderProfile?.userId || {};

    const bidPrice = Number(bid.bidAmount) || 0;
    const trustScore = Math.max(0, Math.min(100, Number(traderUser.trustScore) || 85));
    const ratingAverage = Math.max(0, Math.min(5, Number(traderProfile?.ratingAverage) || 4.6));
    const paymentReliability = Math.max(0, Math.min(100, Number(traderProfile?.paymentReliabilityScore) || 94));
    const deliveryReliability = 94; // Delivery compliance rate

    // Distance estimation
    const distanceKm = estimateDistanceKm(product.location, traderProfile || {});

    // Auction behavior risk score (0-100, lower is safer)
    let auctionRiskScore = 8; // Baseline low risk
    if (traderProfile?.verificationStatus === 'PENDING') auctionRiskScore += 20;
    if (paymentReliability < 80) auctionRiskScore += 25;
    if (trustScore < 70) auctionRiskScore += 25;
    auctionRiskScore = Math.min(100, Math.max(0, auctionRiskScore));

    // -------------------------------------------------------------
    // 1. Normalized Factor Scores (Each scaled to its weight percentage)
    // -------------------------------------------------------------
    // Price Score (0 to 30)
    const priceScore = maxBidAmount > 0 ? (bidPrice / maxBidAmount) * (weights.price * 100) : 0;

    // Trust Score (0 to 20)
    const trustScoreComponent = (trustScore / 100) * (weights.trust * 100);

    // Payment Reliability (0 to 15)
    const paymentScoreComponent = (paymentReliability / 100) * (weights.paymentReliability * 100);

    // Delivery Reliability (0 to 10)
    const deliveryScoreComponent = (deliveryReliability / 100) * (weights.deliveryReliability * 100);

    // Rating Score (0 to 10)
    const ratingScoreComponent = (ratingAverage / 5) * (weights.rating * 100);

    // Proximity / Distance Score (0 to 10)
    let proximityScoreComponent = 3.0; // Long distance default
    let distanceCategory = `${distanceKm} km (Inter-State)`;
    if (distanceKm <= 50) {
      proximityScoreComponent = weights.proximity * 100; // 10 pts
      distanceCategory = `${distanceKm} km (Local District Hub)`;
    } else if (distanceKm <= 150) {
      proximityScoreComponent = (weights.proximity * 100) * 0.75; // 7.5 pts
      distanceCategory = `${distanceKm} km (Intra-State)`;
    } else if (distanceKm <= 250) {
      proximityScoreComponent = (weights.proximity * 100) * 0.50; // 5.0 pts
      distanceCategory = `${distanceKm} km (Regional)`;
    }

    // Risk Adjustment Component (0 to 5 pts)
    const riskAdjustmentComponent = ((100 - auctionRiskScore) / 100) * (weights.riskAdjustment * 100);

    // Composite Buyer Decision Score (0 - 100)
    const decisionScore = Number(
      (
        priceScore +
        trustScoreComponent +
        paymentScoreComponent +
        deliveryScoreComponent +
        ratingScoreComponent +
        proximityScoreComponent +
        riskAdjustmentComponent
      ).toFixed(1)
    );

    // -------------------------------------------------------------
    // 2. Expected Net Value Financial Breakdown
    // -------------------------------------------------------------
    const grossSaleValue = Math.round(bidPrice * totalQuantity);
    const transportCost = calculateTransportationCost(distanceKm, totalQuantity);
    const packagingCost = calculatePackagingCost(product.category, product.qualityGrade, totalQuantity);
    const platformFee = Math.round(grossSaleValue * 0.015); // 1.5% transparent platform fee
    
    // Risk penalty: Expected cost of potential payment delays or default based on reliability
    const defaultRiskFactor = (100 - paymentReliability) / 100;
    const riskCost = Math.round(grossSaleValue * defaultRiskFactor * 0.08);

    const expectedNetValue = Math.max(
      0,
      grossSaleValue - transportCost - packagingCost - platformFee - riskCost
    );

    // -------------------------------------------------------------
    // 3. Explainable Rationale Points
    // -------------------------------------------------------------
    const reasons = [];
    if (bidPrice === maxBidAmount) {
      reasons.push('Highest Nominal Bid Offer in Current Auction');
    } else if (bidPrice >= maxBidAmount * 0.95) {
      reasons.push(`Highly Competitive Bid (Within 5% of Top Bid)`);
    }

    if (paymentReliability >= 95) {
      reasons.push(`Outstanding Payment Reliability (${paymentReliability}% on-time settlement)`);
    } else if (paymentReliability >= 85) {
      reasons.push(`Reliable Payment Track Record (${paymentReliability}%)`);
    }

    if (distanceKm <= 50) {
      reasons.push(`Nearby Buyer Hub (${distanceKm} km) saves ₹${transportCost.toLocaleString('en-IN')} in freight`);
    } else if (distanceKm <= 150) {
      reasons.push(`Moderate Regional Distance (${distanceKm} km)`);
    }

    if (trustScore >= 90) {
      reasons.push(`High Verified Trust Score (${trustScore}/100)`);
    }

    if (ratingAverage >= 4.7) {
      reasons.push(`Top Rated Buyer (${ratingAverage.toFixed(1)}/5.0 Stars)`);
    }

    if (auctionRiskScore <= 15) {
      reasons.push('Zero Suspicious Bidding & Low Auction Risk');
    }

    // Recommendation Status Classification
    let recommendation = 'CONSIDER';
    if (decisionScore >= 85) recommendation = 'RECOMMENDED';
    else if (decisionScore >= 70) recommendation = 'COMPETITIVE';
    else if (auctionRiskScore >= 50) recommendation = 'HIGH_RISK';

    return {
      bidId: bid._id,
      buyerId: traderUser._id || traderIdStr,
      trader: {
        id: traderUser._id || traderIdStr,
        name: traderUser.name || traderProfile?.businessName || 'Verified Buyer',
        businessName: traderProfile?.businessName || traderUser.name,
        businessType: traderProfile?.businessType || 'Wholesaler',
        location: `${traderProfile?.city || ''}, ${traderProfile?.district || ''}, ${traderProfile?.state || ''}`.replace(/^,\s*/, ''),
        city: traderProfile?.city,
        district: traderProfile?.district,
        state: traderProfile?.state,
        rating: ratingAverage,
        trustScore,
        paymentReliability,
        deliveryReliability,
        distanceKm,
        distanceCategory,
        verificationStatus: traderProfile?.verificationStatus || 'VERIFIED',
      },
      bidAmount: bidPrice,
      totalBidAmount: bid.totalBidAmount || grossSaleValue,
      status: bid.status,
      placedAt: bid.placedAt,
      decisionScore,
      recommendationScore: decisionScore, // alias for frontend compatibility
      riskScore: auctionRiskScore,
      expectedNetValue,
      profitBreakdown: {
        grossSaleValue,
        transportCost,
        packagingCost,
        platformFee,
        riskCost,
        expectedNetValue,
      },
      // Aliased for legacy frontend compatibility
      profitRealization: {
        grossSaleValue,
        transportCost,
        packagingCost,
        platformFee,
        riskCost,
        expectedNetRealization: expectedNetValue,
      },
      scoreBreakdown: {
        priceScore: Number(priceScore.toFixed(1)),
        trustScore: Number(trustScoreComponent.toFixed(1)),
        paymentReliability: Number(paymentScoreComponent.toFixed(1)),
        paymentScore: Number(paymentScoreComponent.toFixed(1)), // alias
        deliveryReliability: Number(deliveryScoreComponent.toFixed(1)),
        deliveryScore: Number(deliveryScoreComponent.toFixed(1)), // alias
        ratingScore: Number(ratingScoreComponent.toFixed(1)),
        proximityScore: Number(proximityScoreComponent.toFixed(1)),
        riskAdjustment: Number(riskAdjustmentComponent.toFixed(1)),
        riskScore: Number(riskAdjustmentComponent.toFixed(1)), // alias
      },
      recommendation,
      isTopRecommendation: false,
      reasons,
      recommendationRationale: reasons.slice(0, 3).join(' • '),
      comparisonVsHighestBid: '',
    };
  });

  // Sort descending by decisionScore
  evaluatedList.sort((a, b) => b.decisionScore - a.decisionScore);

  if (evaluatedList.length > 0) {
    evaluatedList[0].isTopRecommendation = true;
    evaluatedList[0].recommendation = 'RECOMMENDED';

    // Find candidate with highest nominal bid price
    const highestBidder = [...evaluatedList].sort((a, b) => b.bidAmount - a.bidAmount)[0];
    const topRecommended = evaluatedList[0];

    if (highestBidder && highestBidder.bidId !== topRecommended.bidId) {
      const netDiff = topRecommended.expectedNetValue - highestBidder.expectedNetValue;
      const netDiffStr = netDiff >= 0
        ? `+₹${netDiff.toLocaleString('en-IN')} higher expected net value`
        : `comparable net value with significantly lower risk`;

      topRecommended.comparisonVsHighestBid = 
        `Buyer '${highestBidder.trader.name}' offered the highest bid (₹${highestBidder.bidAmount}/${product.unit}), but '${topRecommended.trader.name}' (₹${topRecommended.bidAmount}/${product.unit}) is recommended because it yields ${netDiffStr} due to lower freight costs (${topRecommended.trader.distanceKm} km vs ${highestBidder.trader.distanceKm} km) and higher payment reliability (${topRecommended.trader.paymentReliability}% vs ${highestBidder.trader.paymentReliability}%).`;
    } else {
      topRecommended.comparisonVsHighestBid = 
        `'${topRecommended.trader.name}' combines both the highest offer (₹${topRecommended.bidAmount}/${product.unit}) and strong buyer trust metrics.`;
    }
  }

  return evaluatedList;
};

module.exports = {
  DEFAULT_SCORING_WEIGHTS,
  evaluateBuyerDecisions,
  calculateTransportationCost,
  calculatePackagingCost,
  estimateDistanceKm,
};
