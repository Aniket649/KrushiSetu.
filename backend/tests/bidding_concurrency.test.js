const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Bid = require('../src/models/Bid');

let farmerToken, trader1Token, trader2Token;
let farmerUser, trader1User, trader2User;
let testProduct;

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();

  // Setup Farmer
  const farmerRes = await request(app).post('/api/auth/register').send({
    name: 'Farmer Shinde',
    mobile: '9111111111',
    password: 'password123',
    role: 'FARMER',
    district: 'Nashik',
    state: 'Maharashtra',
  });
  farmerToken = farmerRes.body.data.token;
  farmerUser = farmerRes.body.data.user;

  // Setup Trader 1
  const t1Res = await request(app).post('/api/auth/register').send({
    name: 'Trader Amit',
    mobile: '9222222222',
    password: 'password123',
    role: 'TRADER',
    businessName: 'Amit Agro',
    district: 'Pune',
    state: 'Maharashtra',
  });
  trader1Token = t1Res.body.data.token;
  trader1User = t1Res.body.data.user;

  // Setup Trader 2
  const t2Res = await request(app).post('/api/auth/register').send({
    name: 'Trader Vikram',
    mobile: '9333333333',
    password: 'password123',
    role: 'TRADER',
    businessName: 'Vikram Exports',
    district: 'Mumbai',
    state: 'Maharashtra',
  });
  trader2Token = t2Res.body.data.token;
  trader2User = t2Res.body.data.user;
});

afterAll(async () => {
  await closeTestDB();
});

beforeEach(async () => {
  await Product.deleteMany({});
  await Bid.deleteMany({});

  // Create live test produce listing: Tomato 500 KG, min bid ₹20
  testProduct = await Product.create({
    farmerId: farmerUser.id,
    title: '500 KG Fresh Hybrid Tomatoes',
    category: 'Vegetables',
    description: 'Farm fresh juicy tomatoes ready for auction.',
    quantity: 500,
    availableQuantity: 500,
    unit: 'KG',
    expectedPrice: 28,
    minBidPrice: 20,
    currentHighestBid: 0,
    qualityGrade: 'A+',
    harvestDate: new Date(),
    location: { district: 'Nashik', state: 'Maharashtra' },
    sellingMethod: 'AUCTION',
    bidStartDate: new Date(Date.now() - 10000),
    bidEndDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    status: 'APPROVED',
  });
});

describe('⚡ Real-Time Bidding & Concurrency Validation Tests', () => {
  it('should accept a valid opening bid above minimum reserve price', async () => {
    const res = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader1Token}`)
      .send({
        productId: testProduct._id,
        bidAmount: 21,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.currentHighestBid).toBe(21);

    const updatedProduct = await Product.findById(testProduct._id);
    expect(updatedProduct.currentHighestBid).toBe(21);
    expect(updatedProduct.bidsCount).toBe(1);
  });

  it('should reject a bid lower than minimum reserve price', async () => {
    const res = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader1Token}`)
      .send({
        productId: testProduct._id,
        bidAmount: 18, // Min is 20
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('at least the reserve price of ₹20');
  });

  it('should reject a bid lower than or equal to current highest bid', async () => {
    // Trader 1 bids 22
    await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader1Token}`)
      .send({
        productId: testProduct._id,
        bidAmount: 22,
      });

    // Trader 2 attempts to bid 21
    const lowBidRes = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader2Token}`)
      .send({
        productId: testProduct._id,
        bidAmount: 21,
      });

    expect(lowBidRes.statusCode).toBe(400);
    expect(lowBidRes.body.success).toBe(false);

    // Trader 2 attempts to bid equal amount 22
    const equalBidRes = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader2Token}`)
      .send({
        productId: testProduct._id,
        bidAmount: 22,
      });

    expect(equalBidRes.statusCode).toBe(400);
    expect(equalBidRes.body.success).toBe(false);
  });

  it('should correctly handle ascending competitive bids: ₹21 -> ₹23 -> ₹25 -> ₹26', async () => {
    // Trader 1 -> 21
    await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader1Token}`)
      .send({ productId: testProduct._id, bidAmount: 21 });

    // Trader 2 -> 23
    await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader2Token}`)
      .send({ productId: testProduct._id, bidAmount: 23 });

    // Trader 2 -> 25
    await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader2Token}`)
      .send({ productId: testProduct._id, bidAmount: 25 });

    // Trader 1 -> 26
    const finalBid = await request(app)
      .post('/api/traders/bid')
      .set('Authorization', `Bearer ${trader1Token}`)
      .send({ productId: testProduct._id, bidAmount: 26 });

    expect(finalBid.statusCode).toBe(201);
    expect(finalBid.body.data.currentHighestBid).toBe(26);

    const bids = await Bid.find({ productId: testProduct._id }).sort({ bidAmount: -1 });
    expect(bids.length).toBe(4);
    expect(bids[0].bidAmount).toBe(26);
    expect(bids[0].status).toBe('WINNING');
    expect(bids[1].status).toBe('OUTBID');
  });
});
