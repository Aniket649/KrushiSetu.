const mongoose = require('mongoose');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');
const FarmerProfile = require('../src/models/FarmerProfile');
const TraderProfile = require('../src/models/TraderProfile');
const Product = require('../src/models/Product');
const Bid = require('../src/models/Bid');
const Order = require('../src/models/Order');

describe('TASK 14: REAL MONGODB PERSISTENCE & LIFECYCLE VALIDATION', () => {
  let farmerId, buyerId, productId, bidId, orderId;

  beforeAll(async () => {
    await connectTestDB();
    await clearTestDB();
  });

  afterAll(async () => {
    await clearTestDB();
    await closeTestDB();
  });

  test('Step 1: Create Farmer, Buyer, Product, Bid, and Order records', async () => {
    // 1. Create Farmer
    const farmer = await User.create({
      name: 'Farmer Balasaheb',
      email: 'balasaheb@krushisetu.in',
      mobile: '9822112233',
      password: 'FarmerSecurePass123!',
      role: 'FARMER',
      isVerified: true,
      trustScore: 92,
    });
    farmerId = farmer._id;

    await FarmerProfile.create({
      userId: farmer._id,
      village: 'Lasalgaon',
      taluka: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      landAreaAcres: 5,
      primaryCrops: ['Onion', 'Tomato'],
    });

    // 2. Create Buyer
    const buyer = await User.create({
      name: 'Buyer Dnyaneshwar',
      email: 'dnyaneshwar@krushisetu.in',
      mobile: '9833112233',
      password: 'BuyerSecurePass123!',
      role: 'BUYER',
      isVerified: true,
      trustScore: 89,
    });
    buyerId = buyer._id;

    await TraderProfile.create({
      userId: buyer._id,
      businessName: 'Dnyaneshwar Agro Traders',
      businessType: 'Wholesaler',
      businessAddress: 'Shop 42, Market Yard Gultekdi',
      city: 'Pune',
      district: 'Pune',
      state: 'Maharashtra',
      paymentReliabilityScore: 95,
    });

    // 3. Create Product
    const product = await Product.create({
      farmerId: farmer._id,
      title: 'Premium Red Lasalgaon Onion (A Grade)',
      category: 'Vegetables',
      description: 'Well-cured export quality red onions directly from farm storage.',
      quantity: 50,
      availableQuantity: 50,
      unit: 'QUINTAL',
      expectedPrice: 2400,
      minBidPrice: 2100,
      currentHighestBid: 2450,
      sellingMethod: 'AUCTION',
      qualityGrade: 'A',
      status: 'APPROVED',
      harvestDate: new Date(),
      location: {
        district: 'Nashik',
        state: 'Maharashtra',
        village: 'Lasalgaon',
        taluka: 'Niphad',
      },
      bidEndDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    productId = product._id;

    // 4. Create Bid
    const bid = await Bid.create({
      productId: product._id,
      traderId: buyer._id,
      bidAmount: 2450,
      totalBidAmount: 2450 * 50,
      status: 'ACCEPTED',
    });
    bidId = bid._id;

    // 5. Create Order
    const order = await Order.create({
      orderNumber: `ORD-${Date.now()}-101`,
      farmerId: farmer._id,
      buyerId: buyer._id,
      productId: product._id,
      bidId: bid._id,
      quantity: 50,
      unitPrice: 2450,
      unit: 'QUINTAL',
      totalAmount: 122500,
      finalAmount: 122500,
      orderStatus: 'PAID',
      paymentStatus: 'PAID',
    });
    orderId = order._id;

    expect(farmerId).toBeDefined();
    expect(buyerId).toBeDefined();
    expect(productId).toBeDefined();
    expect(bidId).toBeDefined();
    expect(orderId).toBeDefined();
  });

  test('Step 2: Simulate complete Backend Restart (Disconnect & Fresh Reconnect)', async () => {
    // Force complete disconnect of Mongoose
    await mongoose.disconnect();
    expect(mongoose.connection.readyState).toBe(0); // Disconnected

    // Fresh reconnect to MongoDB database
    await connectTestDB();
    expect(mongoose.connection.readyState).toBe(1); // Connected
  });

  test('Step 3: Query MongoDB again — All Farmer, Buyer, Product, Bid, Order data must still exist intact', async () => {
    // 1. Verify Farmer and profile
    const retrievedFarmer = await User.findById(farmerId);
    expect(retrievedFarmer).not.toBeNull();
    expect(retrievedFarmer.name).toBe('Farmer Balasaheb');
    expect(retrievedFarmer.role).toBe('FARMER');

    const retrievedFarmerProfile = await FarmerProfile.findOne({ userId: farmerId });
    expect(retrievedFarmerProfile).not.toBeNull();
    expect(retrievedFarmerProfile.district).toBe('Nashik');

    // 2. Verify Buyer and profile
    const retrievedBuyer = await User.findById(buyerId);
    expect(retrievedBuyer).not.toBeNull();
    expect(retrievedBuyer.name).toBe('Buyer Dnyaneshwar');
    expect(retrievedBuyer.role).toBe('BUYER');

    const retrievedTraderProfile = await TraderProfile.findOne({ userId: buyerId });
    expect(retrievedTraderProfile).not.toBeNull();
    expect(retrievedTraderProfile.businessName).toBe('Dnyaneshwar Agro Traders');

    // 3. Verify Product
    const retrievedProduct = await Product.findById(productId);
    expect(retrievedProduct).not.toBeNull();
    expect(retrievedProduct.title).toBe('Premium Red Lasalgaon Onion (A Grade)');
    expect(retrievedProduct.currentHighestBid).toBe(2450);
    expect(retrievedProduct.farmerId.toString()).toBe(farmerId.toString());

    // 4. Verify Bid
    const retrievedBid = await Bid.findById(bidId);
    expect(retrievedBid).not.toBeNull();
    expect(retrievedBid.bidAmount).toBe(2450);
    expect(retrievedBid.traderId.toString()).toBe(buyerId.toString());
    expect(retrievedBid.productId.toString()).toBe(productId.toString());

    // 5. Verify Order with full population
    const retrievedOrder = await Order.findById(orderId)
      .populate('farmerId', 'name mobile')
      .populate('buyerId', 'name mobile')
      .populate('productId', 'title qualityGrade');

    expect(retrievedOrder).not.toBeNull();
    expect(retrievedOrder.finalAmount).toBe(122500);
    expect(retrievedOrder.orderStatus).toBe('PAID');
    expect(retrievedOrder.farmerId.name).toBe('Farmer Balasaheb');
    expect(retrievedOrder.buyerId.name).toBe('Buyer Dnyaneshwar');
    expect(retrievedOrder.productId.title).toBe('Premium Red Lasalgaon Onion (A Grade)');
  });
});
