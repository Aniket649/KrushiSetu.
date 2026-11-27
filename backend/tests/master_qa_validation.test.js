const mongoose = require('mongoose');
const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');
const FarmerProfile = require('../src/models/FarmerProfile');
const TraderProfile = require('../src/models/TraderProfile');
const CustomerProfile = require('../src/models/CustomerProfile');
const Product = require('../src/models/Product');
const Bid = require('../src/models/Bid');
const Order = require('../src/models/Order');
const Payment = require('../src/models/Payment');
const Delivery = require('../src/models/Delivery');
const Review = require('../src/models/Review');
const Complaint = require('../src/models/Complaint');
const Notification = require('../src/models/Notification');
const AuditLog = require('../src/models/AuditLog');
const { analyzeBidActivity } = require('../src/services/fraudDetectionService');
const { evaluateBuyerDecisions } = require('../src/services/buyerDecisionEngine');
const { recalculateTrustScore } = require('../src/services/trustScoreService');

describe('KRUSHISETU MASTER QA & SECURITY VALIDATION SUITE', () => {
  let adminToken, farmerAToken, farmerBToken, buyerAToken, buyerBToken, customerToken;
  let adminUser, farmerAUser, farmerBUser, buyerAUser, buyerBUser, customerUser;
  let sampleProduct, buyerABid, buyerBBid;

  beforeAll(async () => {
    await connectTestDB();
    await clearTestDB();

    // 1. Create Admin securely
    adminUser = await User.create({
      name: 'Admin User',
      email: 'admin.qa@krushisetu.in',
      mobile: '9999900001',
      password: 'AdminPassword123!',
      role: 'ADMIN',
      isVerified: true,
      isActive: true,
    });
    adminToken = adminUser.generateAuthToken();

    // 2. Create Farmer A
    const farmerARes = await request(app).post('/api/auth/register').send({
      name: 'Farmer Ramesh',
      email: 'farmerA.qa@krushisetu.in',
      mobile: '9822900001',
      password: 'FarmerPassword123!',
      role: 'FARMER',
    });
    farmerAToken = farmerARes.body.data.token;
    farmerAUser = farmerARes.body.data.user;

    // 3. Create Farmer B (For IDOR / Horizontal Privilege Testing)
    const farmerBRes = await request(app).post('/api/auth/register').send({
      name: 'Farmer Suresh',
      email: 'farmerB.qa@krushisetu.in',
      mobile: '9822900002',
      password: 'FarmerPassword123!',
      role: 'FARMER',
    });
    farmerBToken = farmerBRes.body.data.token;
    farmerBUser = farmerBRes.body.data.user;

    // 4. Create Buyer A (Trader)
    const buyerARes = await request(app).post('/api/auth/register').send({
      name: 'Buyer Amit',
      email: 'buyerA.qa@krushisetu.in',
      mobile: '9833900001',
      password: 'BuyerPassword123!',
      role: 'TRADER',
    });
    buyerAToken = buyerARes.body.data.token;
    buyerAUser = buyerARes.body.data.user;

    // Update Buyer A Profile
    await TraderProfile.findOneAndUpdate(
      { userId: buyerAUser.id },
      {
        businessName: 'Amit Agro Wholesale',
        businessAddress: 'APMC Pune',
        city: 'Pune',
        district: 'Pune',
        state: 'Maharashtra',
        paymentReliabilityScore: 95,
        ratingAverage: 4.8,
      },
      { upsert: true }
    );

    // 5. Create Buyer B (Trader)
    const buyerBRes = await request(app).post('/api/auth/register').send({
      name: 'Buyer Vikram',
      email: 'buyerB.qa@krushisetu.in',
      mobile: '9833900002',
      password: 'BuyerPassword123!',
      role: 'TRADER',
    });
    buyerBToken = buyerBRes.body.data.token;
    buyerBUser = buyerBRes.body.data.user;

    // Update Buyer B Profile
    await TraderProfile.findOneAndUpdate(
      { userId: buyerBUser.id },
      {
        businessName: 'Vikram Mandi Exports',
        businessAddress: 'APMC Thane',
        city: 'Thane',
        district: 'Thane',
        state: 'Maharashtra',
        paymentReliabilityScore: 68,
        ratingAverage: 4.0,
      },
      { upsert: true }
    );

    // 6. Create Customer
    const customerRes = await request(app).post('/api/auth/register').send({
      name: 'Customer Priya',
      email: 'customer.qa@krushisetu.in',
      mobile: '9844900001',
      password: 'CustomerPassword123!',
      role: 'CUSTOMER',
    });
    customerToken = customerRes.body.data.token;
    customerUser = customerRes.body.data.user;
  });

  afterAll(async () => {
    await clearTestDB();
    await closeTestDB();
  });

  // ==========================================
  // SECTION 1: HEALTH CHECK & STARTUP
  // ==========================================
  test('1.1 Health endpoint returns 200 OK and uptime metadata', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('KrushiSetu API');
    expect(res.body.database).toBe('connected');
    expect(res.body).toHaveProperty('uptime');
  });

  // ==========================================
  // SECTION 2: AUTHENTICATION & SECURITY
  // ==========================================
  test('2.1 Prevents duplicate email registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate Test',
      email: 'farmerA.qa@krushisetu.in',
      mobile: '9822999999',
      password: 'SomePassword123!',
      role: 'FARMER',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('2.2 Valid login returns JWT token and sanitized user profile (no password hash)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      mobileOrEmail: 'farmerA.qa@krushisetu.in',
      password: 'FarmerPassword123!',
    });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('token');
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  test('2.3 Rejects login with invalid password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      mobileOrEmail: 'farmerA.qa@krushisetu.in',
      password: 'WrongPassword!',
    });
    expect(res.status).toBe(401);
  });

  test('2.4 Unauthenticated request to protected route returns 401 Unauthorized', async () => {
    const res = await request(app).get('/api/farmers/dashboard');
    expect(res.status).toBe(401);
  });

  // ==========================================
  // SECTION 3: RBAC & PRIVILEGE ESCALATION
  // ==========================================
  test('3.1 Vertical Privilege Escalation: Farmer cannot access Admin API', async () => {
    const res = await request(app)
      .get('/api/admin/metrics')
      .set('Authorization', `Bearer ${farmerAToken}`);
    expect(res.status).toBe(403);
  });

  test('3.2 Vertical Privilege Escalation: Buyer cannot access Admin API', async () => {
    const res = await request(app)
      .get('/api/admin/fraud-alerts')
      .set('Authorization', `Bearer ${buyerAToken}`);
    expect(res.status).toBe(403);
  });

  test('3.3 Vertical Privilege Escalation: Customer cannot list produce via Farmer API', async () => {
    const res = await request(app)
      .post('/api/farmers/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ title: 'Illegal Product' });
    expect(res.status).toBe(403);
  });

  // ==========================================
  // SECTION 4: FARMER LISTING & ADMIN VERIFICATION
  // ==========================================
  test('4.1 Farmer A lists produce with validation checks', async () => {
    // Missing required fields
    const invalidRes = await request(app)
      .post('/api/farmers/products')
      .set('Authorization', `Bearer ${farmerAToken}`)
      .send({ title: 'Only Title' });
    expect(invalidRes.status).toBe(400);

    // Valid product listing
    const validRes = await request(app)
      .post('/api/farmers/products')
      .set('Authorization', `Bearer ${farmerAToken}`)
      .send({
        title: 'Nashik Red Onions (QA Lot)',
        category: 'Vegetables',
        variety: 'Garwa',
        description: 'Naturally cured red onions from Niphad.',
        quantity: 1000,
        unit: 'KG',
        expectedPrice: 48,
        minBidPrice: 40,
        qualityGrade: 'A+',
        harvestDate: new Date().toISOString(),
        bidDurationHours: 48,
        district: 'Nashik',
        state: 'Maharashtra',
      });

    expect(validRes.status).toBe(201);
    expect(validRes.body.data.status).toBe('PENDING');
    sampleProduct = validRes.body.data;
  });

  test('4.2 Admin approves the product listing for bidding', async () => {
    const res = await request(app)
      .put(`/api/admin/products/${sampleProduct._id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'APPROVED' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('APPROVED');
  });

  // ==========================================
  // SECTION 5: BUYER DISCOVERY & BIDDING
  // ==========================================
  test('5.1 Marketplace shows approved product and supports filtering', async () => {
    const res = await request(app)
      .get('/api/products')
      .query({ category: 'Vegetables', search: 'Nashik' });

    expect(res.status).toBe(200);
    expect(res.body.data.products.length).toBeGreaterThanOrEqual(1);
    const found = res.body.data.products.find((p) => p._id.toString() === sampleProduct._id.toString());
    expect(found).toBeDefined();
  });

  test('5.2 Buyer A places valid bid via API', async () => {
    // Bid below reserve price fails
    const lowBidRes = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${buyerAToken}`)
      .send({ productId: sampleProduct._id, bidAmount: 30 });
    expect(lowBidRes.status).toBe(400);

    // Valid initial bid
    const validBidRes = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${buyerAToken}`)
      .send({ productId: sampleProduct._id, bidAmount: 50 });

    expect(validBidRes.status).toBe(201);
    const bidData = validBidRes.body.data.bid || validBidRes.body.data;
    expect(bidData.bidAmount).toBe(50);
    buyerABid = bidData;
  });

  test('5.3 Buyer B places higher nominal bid', async () => {
    const validBidRes = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${buyerBToken}`)
      .send({ productId: sampleProduct._id, bidAmount: 53 });

    expect(validBidRes.status).toBe(201);
    const bidData = validBidRes.body.data.bid || validBidRes.body.data;
    expect(bidData.bidAmount).toBe(53);
    buyerBBid = bidData;
  });

  // ==========================================
  // SECTION 6: BUYER DECISION ENGINE & EXPECTED NET VALUE
  // ==========================================
  test('6.1 Decision Engine evaluates bids and calculates Expected Net Value correctly', async () => {
    const res = await request(app)
      .get(`/api/farmers/products/${sampleProduct._id}/bids`)
      .set('Authorization', `Bearer ${farmerAToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('recommendations');
    const recs = res.body.data.recommendations;
    expect(recs.length).toBe(2);

    const topRec = recs.find((r) => r.isTopRecommendation);
    expect(topRec).toBeDefined();
    expect(topRec).toHaveProperty('expectedNetValue');
    expect(topRec).toHaveProperty('profitBreakdown');
    expect(topRec.profitBreakdown).toHaveProperty('grossSaleValue');
    expect(topRec.profitBreakdown).toHaveProperty('transportCost');
    expect(topRec.profitBreakdown).toHaveProperty('packagingCost');
    expect(topRec.profitBreakdown).toHaveProperty('platformFee');
    expect(topRec.profitBreakdown).toHaveProperty('riskCost');

    // Expected net value formula check
    const pb = topRec.profitBreakdown;
    const calcNet = pb.grossSaleValue - pb.transportCost - pb.packagingCost - pb.platformFee - pb.riskCost;
    expect(topRec.expectedNetValue).toBe(calcNet);
  });

  // ==========================================
  // SECTION 7: IDOR & HORIZONTAL PRIVILEGE SECURITY
  // ==========================================
  test('7.1 Horizontal Privilege Escalation: Farmer B cannot select bid on Farmer A product', async () => {
    const res = await request(app)
      .post('/api/farmers/select-bid')
      .set('Authorization', `Bearer ${farmerBToken}`)
      .send({ productId: sampleProduct._id, bidId: buyerABid._id });

    expect(res.status).toBe(404); // Scoped to req.user._id
  });

  // ==========================================
  // SECTION 8: FARMER SELECTS BUYER & ORDER CREATION
  // ==========================================
  let createdOrder;
  test('8.1 Farmer A selects Buyer A bid, creating Order with pending payment', async () => {
    const res = await request(app)
      .post('/api/farmers/select-bid')
      .set('Authorization', `Bearer ${farmerAToken}`)
      .send({ productId: sampleProduct._id, bidId: buyerABid._id });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('order');
    createdOrder = res.body.data.order;
    expect(createdOrder.orderStatus).toBe('PENDING_PAYMENT');
    expect(createdOrder.paymentStatus).toBe('PENDING_PAYMENT');
  });

  // ==========================================
  // SECTION 9: ESCROW PAYMENT & DELIVERY
  // ==========================================
  test('9.1 Buyer A initiates and verifies escrow payment', async () => {
    const intentRes = await request(app)
      .post('/api/payments/create-intent')
      .set('Authorization', `Bearer ${buyerAToken}`)
      .send({ orderId: createdOrder._id });

    expect(intentRes.status).toBe(200);

    const verifyRes = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${buyerAToken}`)
      .send({
        orderId: createdOrder._id,
        paymentId: `PAY-SANDBOX-${Date.now()}`,
        paymentMethod: 'UPI',
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.order.paymentStatus).toBe('PAID');
  });

  test('9.2 Delivery record is created and OTP verification completes handover', async () => {
    const delivRes = await request(app)
      .get(`/api/deliveries/order/${createdOrder._id}`)
      .set('Authorization', `Bearer ${farmerAToken}`);

    expect(delivRes.status).toBe(200);
    const delivery = delivRes.body.data.delivery || delivRes.body.data;
    expect(delivery).toHaveProperty('deliveryOtp');

    // Verify OTP
    const otpVerifyRes = await request(app)
      .post('/api/deliveries/verify-otp')
      .set('Authorization', `Bearer ${buyerAToken}`)
      .send({ orderId: createdOrder._id, otp: delivery.deliveryOtp });

    expect(otpVerifyRes.status).toBe(200);
    expect(['DELIVERED', 'COMPLETED']).toContain(otpVerifyRes.body.data.order.orderStatus);
  });

  // ==========================================
  // SECTION 10: REVIEWS & TRUST SCORE RECALCULATION
  // ==========================================
  test('10.1 Buyer A submits 5-star review for Farmer A', async () => {
    const res = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${buyerAToken}`)
      .send({
        orderId: createdOrder._id,
        revieweeId: farmerAUser.id,
        rating: 5,
        comment: 'Excellent quality onions and prompt farm gate handover!',
      });

    expect(res.status).toBe(201);

    // Verify trust score recalculation service
    const updatedTrust = await recalculateTrustScore(farmerAUser.id);
    expect(updatedTrust).toBeGreaterThanOrEqual(50);
  });

  // ==========================================
  // SECTION 11: AUCTION RISK MONITOR
  // ==========================================
  test('11.1 Auction Risk service detects self-bidding attempt', async () => {
    const analysis = await analyzeBidActivity({
      product: { _id: sampleProduct._id, farmerId: farmerAUser.id, expectedPrice: 48, title: 'Onion' },
      trader: { _id: farmerAUser.id, role: 'TRADER', name: 'Farmer Acting as Trader' },
      bidAmount: 50,
      ipAddress: '127.0.0.1',
    });

    expect(analysis.severity).toBe('CRITICAL');
    expect(analysis.riskScore).toBeGreaterThanOrEqual(60);
    expect(analysis.flags[0]).toContain('Self-bidding');
  });

  // ==========================================
  // SECTION 12: AGRO ADVISORY & MULTILINGUAL AI ASSISTANT
  // ==========================================
  test('12.1 Price Forecast and Mandi Rates advisory endpoints function correctly', async () => {
    const forecastRes = await request(app)
      .get('/api/advisory/price-forecast')
      .query({ crop: 'Onion', days: 30 });
    expect(forecastRes.status).toBe(200);
    expect(forecastRes.body.data).toHaveProperty('priceTrendHistory');

    const mandiRes = await request(app).get('/api/advisory/mandi-rates');
    expect(mandiRes.status).toBe(200);
    const mandiList = mandiRes.body.data.mandis || mandiRes.body.data;
    expect(mandiList.length).toBeGreaterThan(0);
  });

  test('12.2 Krushi Sahayak Multilingual AI assistant responds to Marathi, Hindi and English queries', async () => {
    const queries = [
      { text: 'माझ्या कांद्याचा भाव किती आहे?', lang: 'mr' },
      { text: 'गेहूं का मंडी भाव क्या है?', lang: 'hi' },
      { text: 'What is the recommended buyer for my lot?', lang: 'en' },
    ];

    for (const q of queries) {
      const res = await request(app)
        .post('/api/advisory/ask-sahayak')
        .send({ query: q.text, language: q.lang });

      expect(res.status).toBe(200);
      const replyText = res.body.data.reply || res.body.data.answer;
      expect(replyText).toBeDefined();
      expect(replyText.length).toBeGreaterThan(0);
    }
  });

  // ==========================================
  // SECTION 13: LOGISTICS & COLD STORAGE
  // ==========================================
  test('13.1 Cold Storage and Vehicle Fleet lookup endpoints return data', async () => {
    const csRes = await request(app).get('/api/logistics/cold-storages');
    expect(csRes.status).toBe(200);
    expect(csRes.body.data).toBeDefined();

    const fleetRes = await request(app).get('/api/logistics/vehicles');
    expect(fleetRes.status).toBe(200);
    expect(fleetRes.body.data.length).toBeGreaterThan(0);
  });

  // ==========================================
  // SECTION 14: CUSTOMER CART & DIRECT SPOT PURCHASE
  // ==========================================
  test('14.1 Customer can manage retail cart and place direct orders', async () => {
    // Add to cart
    const addRes = await request(app)
      .post('/api/customers/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: sampleProduct._id, quantity: 5 });
    expect(addRes.status).toBe(200);

    // Get cart
    const getRes = await request(app)
      .get('/api/customers/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(getRes.status).toBe(200);
    expect(Array.isArray(getRes.body.data)).toBe(true);
    expect(getRes.body.data.length).toBe(1);

    // Clear cart
    const clearRes = await request(app)
      .delete('/api/customers/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(clearRes.status).toBe(200);
    expect(Array.isArray(clearRes.body.data)).toBe(true);
    expect(clearRes.body.data.length).toBe(0);
  });

  // ==========================================
  // SECTION 15: ADMIN AUDIT LOGS & USER STATUS
  // ==========================================
  test('15.1 Admin can retrieve full audit logs and metrics', async () => {
    const logsRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(logsRes.status).toBe(200);
    expect(Array.isArray(logsRes.body.data.logs)).toBe(true);

    const metricsRes = await request(app)
      .get('/api/admin/metrics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(metricsRes.status).toBe(200);
    expect(metricsRes.body.data).toHaveProperty('users');
    expect(metricsRes.body.data.users).toHaveProperty('totalUsers');
  });
});
