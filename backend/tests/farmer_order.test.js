const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Bid = require('../src/models/Bid');
const Order = require('../src/models/Order');

let farmerToken, traderToken;
let farmerUser, traderUser;

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();

  const fRes = await request(app).post('/api/auth/register').send({
    name: 'Ramesh Patil',
    mobile: '9822011111',
    password: 'password123',
    role: 'FARMER',
    district: 'Nashik',
    state: 'Maharashtra',
  });
  farmerToken = fRes.body.data.token;
  farmerUser = fRes.body.data.user;

  const tRes = await request(app).post('/api/auth/register').send({
    name: 'Amit Agrawal',
    mobile: '9833011111',
    password: 'password123',
    role: 'TRADER',
    businessName: 'Agrawal Agro Traders',
    district: 'Pune',
    state: 'Maharashtra',
  });
  traderToken = tRes.body.data.token;
  traderUser = tRes.body.data.user;
});

afterAll(async () => {
  await closeTestDB();
});

describe('🛒 Farmer Bid Selection & Order Payment Lifecycle Tests', () => {
  it('should allow a farmer to compare bids, select a buyer, create an Order, and verify sandbox payment', async () => {
    // 1. Create a product
    const product = await Product.create({
      farmerId: farmerUser.id,
      title: '500 KG Fresh Tomato',
      category: 'Vegetables',
      description: 'Nashik farm fresh tomatoes.',
      quantity: 500,
      availableQuantity: 500,
      unit: 'KG',
      expectedPrice: 28,
      minBidPrice: 20,
      currentHighestBid: 26,
      qualityGrade: 'A+',
      harvestDate: new Date(),
      location: { district: 'Nashik', state: 'Maharashtra' },
      sellingMethod: 'AUCTION',
      bidStartDate: new Date(Date.now() - 10000),
      bidEndDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'BIDDING',
    });

    // 2. Create winning bid
    const winningBid = await Bid.create({
      productId: product._id,
      traderId: traderUser.id,
      bidAmount: 26,
      totalBidAmount: 26 * 500,
      status: 'WINNING',
    });

    // 3. Farmer selects winning bid
    const selectRes = await request(app)
      .post('/api/farmers/select-bid')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        productId: product._id,
        bidId: winningBid._id,
      });

    expect(selectRes.statusCode).toBe(200);
    expect(selectRes.body.success).toBe(true);
    expect(selectRes.body.data.order).toBeDefined();
    expect(selectRes.body.data.order.finalAmount).toBe(13000); // 26 * 500

    const orderId = selectRes.body.data.order._id;

    // 4. Trader verifies sandbox payment
    const paymentRes = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${traderToken}`)
      .send({
        orderId,
        paymentMethod: 'UPI',
        transactionId: 'TXN-TEST-123456',
        paymentDetails: { upiId: 'amit.agro@upi' },
      });

    expect(paymentRes.statusCode).toBe(200);
    expect(paymentRes.body.success).toBe(true);
    expect(paymentRes.body.data.order.paymentStatus).toBe('PAID');
    expect(paymentRes.body.data.order.orderStatus).toBe('PAID');
  });
});
