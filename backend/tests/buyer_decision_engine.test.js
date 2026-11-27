const mongoose = require('mongoose');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const { evaluateBuyerDecisions, calculateTransportationCost, calculatePackagingCost, estimateDistanceKm } = require('../src/services/buyerDecisionEngine');
const User = require('../src/models/User');
const TraderProfile = require('../src/models/TraderProfile');
const Product = require('../src/models/Product');
const Bid = require('../src/models/Bid');

describe('AI Buyer Decision Engine & Expected Net Value Tests', () => {
  let farmerUser;
  let buyerA, buyerB, buyerC;
  let onionProduct;

  beforeAll(async () => {
    await connectTestDB();
    await clearTestDB();

    // Create Farmer
    farmerUser = await User.create({
      name: 'Ramesh Patil',
      email: 'ramesh.test@gmail.com',
      mobile: '9822990001',
      password: 'password123',
      role: 'FARMER',
      isVerified: true,
      trustScore: 95,
    });

    // Create Buyer A (Standard bid, Pune)
    buyerA = await User.create({
      name: 'Buyer A (Amit Agrawal)',
      email: 'buyerA@test.com',
      mobile: '9833990001',
      password: 'password123',
      role: 'TRADER',
      isVerified: true,
      trustScore: 82,
    });
    await TraderProfile.create({
      userId: buyerA._id,
      businessName: 'Agrawal Agro Trading',
      businessAddress: 'APMC Pune',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      paymentReliabilityScore: 88,
      ratingAverage: 4.6,
      verificationStatus: 'VERIFIED',
    });

    // Create Buyer B (Highest nominal bid, but low payment reliability & distant)
    buyerB = await User.create({
      name: 'Buyer B (Vikram Mehta)',
      email: 'buyerB@test.com',
      mobile: '9833990002',
      password: 'password123',
      role: 'TRADER',
      isVerified: true,
      trustScore: 62,
    });
    await TraderProfile.create({
      userId: buyerB._id,
      businessName: 'Mehta Commercial Exports',
      businessAddress: 'Vashi APMC',
      city: 'Navi Mumbai',
      district: 'Thane',
      state: 'Maharashtra',
      paymentReliabilityScore: 65,
      ratingAverage: 3.9,
      verificationStatus: 'VERIFIED',
    });

    // Create Buyer C (Optimal bid ₹51, highest trust, local district 35km)
    buyerC = await User.create({
      name: 'Buyer C (Rajesh Kothari)',
      email: 'buyerC@test.com',
      mobile: '9833990003',
      password: 'password123',
      role: 'TRADER',
      isVerified: true,
      trustScore: 96,
    });
    await TraderProfile.create({
      userId: buyerC._id,
      businessName: 'Kothari Direct Agri Hub',
      businessAddress: 'Lasalgaon Mandi',
      city: 'Lasalgaon',
      district: 'Nashik',
      state: 'Maharashtra',
      paymentReliabilityScore: 98,
      ratingAverage: 4.9,
      verificationStatus: 'VERIFIED',
    });

    // Create Onion Product
    onionProduct = await Product.create({
      farmerId: farmerUser._id,
      title: 'Nashik Red Garwa Onions',
      category: 'Vegetables',
      description: 'Handpicked fresh export quality red onions with tight skin and long shelf life.',
      quantity: 1000,
      availableQuantity: 1000,
      unit: 'KG',
      expectedPrice: 48,
      minBidPrice: 40,
      currentHighestBid: 53,
      qualityGrade: 'A+',
      harvestDate: new Date(),
      location: {
        village: 'Pimpalgaon',
        district: 'Nashik',
        state: 'Maharashtra',
      },
      bidEndDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'BIDDING',
    });
  });

  afterAll(async () => {
    await clearTestDB();
    await closeTestDB();
  });

  test('Distance and cost estimation utilities produce realistic figures', () => {
    const localDist = estimateDistanceKm({ district: 'Nashik', state: 'Maharashtra' }, { district: 'Nashik', state: 'Maharashtra' });
    expect(localDist).toBe(35);

    const regionalDist = estimateDistanceKm({ district: 'Nashik', state: 'Maharashtra' }, { district: 'Thane', state: 'Maharashtra' });
    expect(regionalDist).toBe(140);

    const localFreight = calculateTransportationCost(35, 1000);
    expect(localFreight).toBe(1200); // ₹1.2/kg

    const regionalFreight = calculateTransportationCost(140, 1000);
    expect(regionalFreight).toBe(2400); // ₹2.4/kg

    const packaging = calculatePackagingCost('Vegetables', 'A+', 1000);
    expect(packaging).toBe(1400); // ₹1.4/kg for A+ grade
  });

  test('AI Decision Engine ranks Buyer C highest despite Buyer B having the highest bid', async () => {
    const bids = [
      {
        _id: new mongoose.Types.ObjectId(),
        traderId: buyerA,
        bidAmount: 50,
        placedAt: new Date(),
        status: 'OUTBID',
      },
      {
        _id: new mongoose.Types.ObjectId(),
        traderId: buyerB,
        bidAmount: 53, // Highest nominal bid
        placedAt: new Date(),
        status: 'WINNING',
      },
      {
        _id: new mongoose.Types.ObjectId(),
        traderId: buyerC,
        bidAmount: 51,
        placedAt: new Date(),
        status: 'OUTBID',
      },
    ];

    const evaluations = await evaluateBuyerDecisions(onionProduct, bids);

    expect(evaluations.length).toBe(3);

    // Top recommended should be Buyer C
    const topPick = evaluations[0];
    expect(topPick.isTopRecommendation).toBe(true);
    expect(topPick.trader.name).toContain('Buyer C');

    // Verify Decision Score is higher than Buyer B
    const buyerBEval = evaluations.find((e) => e.trader.name.includes('Buyer B'));
    expect(topPick.decisionScore).toBeGreaterThan(buyerBEval.decisionScore);

    // Verify Expected Net Value calculations
    expect(topPick.expectedNetValue).toBeGreaterThan(0);
    expect(topPick.profitBreakdown).toHaveProperty('grossSaleValue');
    expect(topPick.profitBreakdown).toHaveProperty('transportCost');
    expect(topPick.profitBreakdown).toHaveProperty('packagingCost');
    expect(topPick.profitBreakdown).toHaveProperty('platformFee');
    expect(topPick.profitBreakdown).toHaveProperty('expectedNetValue');

    // Verify Explainability Comparison
    expect(topPick.comparisonVsHighestBid).toContain('Buyer B');
    expect(topPick.reasons.length).toBeGreaterThanOrEqual(3);
  });
});
