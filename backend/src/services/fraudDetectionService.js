const Bid = require('../models/Bid');
const Order = require('../models/Order');
const { logAudit } = require('../middleware/auditLogger');
const { sendNotification, broadcastToRole } = require('./notificationService');

/**
 * Auction Guardian — Suspicious Bid Detection (Section 24)
 * Evaluates:
 * - Bid frequency (bursts in under 15-45s)
 * - Bid increments & surge vs reserve/expected
 * - Repeated bidding patterns
 * - Last-second bidding (sniping within 30s of deadline)
 * - Self-bidding attempts
 * - Cancellation history
 * Generates:
 * - Risk Score: 0–100
 * - Status: NORMAL (0–30), WARNING (31–60), HIGH RISK (61–100)
 */
const analyzeBidActivity = async ({ product, trader, bidAmount, ipAddress }) => {
  const flags = [];
  let riskScore = 10; // Baseline low risk for verified actions
  let status = 'NORMAL';

  const farmerIdStr = (product.farmerId?._id || product.farmerId)?.toString();
  const traderIdStr = (trader._id || trader.id)?.toString();

  // 1. Self-bidding attempt
  if (farmerIdStr && traderIdStr && farmerIdStr === traderIdStr) {
    flags.push('Self-bidding violation: Bidding account matches listing Farmer ID.');
    riskScore += 70;
  }

  // 2. Abnormal Bid Surge (>220% of expected or current highest)
  if (product.expectedPrice && bidAmount > product.expectedPrice * 2.2) {
    flags.push(`Abnormal bid surge: ₹${bidAmount} exceeds 220% of expected fair price (₹${product.expectedPrice}).`);
    riskScore += 35;
  }

  // 3. Rapid frequency burst (Check bids within last 45 seconds)
  const fortyFiveSecondsAgo = new Date(Date.now() - 45000);
  const recentBidsCount = await Bid.countDocuments({
    productId: product._id,
    traderId: trader._id,
    placedAt: { $gte: fortyFiveSecondsAgo },
  });

  if (recentBidsCount >= 4) {
    flags.push(`Rapid bidding spike: ${recentBidsCount + 1} bids placed in under 45 seconds.`);
    riskScore += 40;
  } else if (recentBidsCount >= 2) {
    flags.push(`Accelerated bidding: Multiple rapid bids submitted in last 45 seconds.`);
    riskScore += 20;
  }

  // 4. Last-second bid sniping check (within 30 seconds of auction closing)
  if (product.bidEndDate) {
    const timeRemainingMs = new Date(product.bidEndDate).getTime() - Date.now();
    if (timeRemainingMs > 0 && timeRemainingMs <= 30000) {
      flags.push(`Last-second bid placement (${Math.round(timeRemainingMs / 1000)}s before auction close).`);
      riskScore += 15;
    }
  }

  // 5. Check buyer cancellation history (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentCancellations = await Order.countDocuments({
    buyerId: trader._id,
    orderStatus: 'CANCELLED',
    createdAt: { $gte: thirtyDaysAgo },
  });

  if (recentCancellations >= 3) {
    flags.push(`High cancellation frequency: ${recentCancellations} cancelled orders in past 30 days.`);
    riskScore += 25;
  }

  // Normalize risk score to 0 - 100
  riskScore = Math.min(100, Math.max(5, riskScore));

  if (riskScore >= 61) {
    status = 'HIGH RISK';
  } else if (riskScore >= 31) {
    status = 'WARNING';
  } else {
    status = 'NORMAL';
  }

  const isSuspicious = riskScore > 30;

  // Audit log and notify Admin for investigation
  if (isSuspicious) {
    await logAudit({
      userId: trader._id,
      userRole: trader.role,
      action: 'AUCTION_GUARDIAN_ALERT',
      entityType: 'Product',
      entityId: product._id,
      details: {
        riskScore,
        status,
        flags,
        bidAmount,
        productTitle: product.title,
        traderName: trader.name,
      },
      ipAddress,
    });

    if (status === 'HIGH RISK') {
      broadcastToRole('ADMIN', {
        type: 'SECURITY',
        title: `Auction Risk Alert: ${product.title}`,
        message: `High risk signal detected on lot "${product.title}" by ${trader.name} (Risk Score: ${riskScore}/100). Flagged for review.`,
        link: `/admin/fraud-monitor`,
      });
    }
  }

  return {
    isSuspicious,
    riskScore,
    status,
    flags,
    severity: status === 'HIGH RISK' ? 'CRITICAL' : status === 'WARNING' ? 'MEDIUM' : 'NONE',
  };
};

module.exports = { analyzeBidActivity };

