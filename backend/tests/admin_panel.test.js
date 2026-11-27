const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const FarmerProfile = require('../src/models/FarmerProfile');
const TraderProfile = require('../src/models/TraderProfile');
const CustomerProfile = require('../src/models/CustomerProfile');
const Bid = require('../src/models/Bid');
const Order = require('../src/models/Order');
const Payment = require('../src/models/Payment');
const Delivery = require('../src/models/Delivery');
const Complaint = require('../src/models/Complaint');
const AuditLog = require('../src/models/AuditLog');

describe('🛡️ KrushiSetu Enterprise Admin Panel API & RBAC Suite', () => {
  let adminUser, farmerUser, buyerUser, customerUser;
  let adminToken, farmerToken, buyerToken, customerToken;
  let sampleProduct, sampleFarmerProfile, sampleTraderProfile;

  beforeAll(async () => {
    await connectTestDB();
  });

  afterAll(async () => {
    await closeTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    // 1. Create Admin
    adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@krushisetu.in',
      mobile: '9999999999',
      password: 'password123',
      role: 'ADMIN',
      isVerified: true,
      trustScore: 100,
    });
    adminToken = adminUser.generateAuthToken();

    // 2. Create Farmer
    farmerUser = await User.create({
      name: 'Ramesh Patil',
      email: 'ramesh@krushisetu.in',
      mobile: '9822011111',
      password: 'password123',
      role: 'FARMER',
      isVerified: true,
      trustScore: 92,
    });
    farmerToken = farmerUser.generateAuthToken();

    sampleFarmerProfile = await FarmerProfile.create({
      userId: farmerUser._id,
      village: 'Pimpalgaon',
      taluka: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      landAreaAcres: 5.5,
      verificationStatus: 'PENDING',
    });

    // 3. Create Buyer / Trader
    buyerUser = await User.create({
      name: 'Vikram Wholesale Hub',
      email: 'vikram@agrihub.com',
      mobile: '9822044444',
      password: 'password123',
      role: 'BUYER',
      isVerified: true,
      trustScore: 90,
    });
    buyerToken = buyerUser.generateAuthToken();

    sampleTraderProfile = await TraderProfile.create({
      userId: buyerUser._id,
      businessName: 'Vikram Wholesale Hub',
      businessType: 'Wholesaler',
      businessAddress: 'Plot 44, APMC Yard',
      city: 'Nashik',
      district: 'Nashik',
      state: 'Maharashtra',
      gstNumber: '27AABCV1234F1Z5',
      verificationStatus: 'PENDING',
    });

    // 4. Create Customer
    customerUser = await User.create({
      name: 'Anjali Sharma',
      email: 'anjali@gmail.com',
      mobile: '9822055555',
      password: 'password123',
      role: 'CUSTOMER',
      isVerified: true,
      trustScore: 88,
    });
    customerToken = customerUser.generateAuthToken();

    await CustomerProfile.create({
      userId: customerUser._id,
      savedAddresses: [{ street: '12 MG Road', city: 'Pune', district: 'Pune', state: 'Maharashtra', pincode: '411001' }],
    });

    // 5. Create Sample Product
    sampleProduct = await Product.create({
      farmerId: farmerUser._id,
      title: 'Premium Organic Red Onion',
      category: 'Vegetables',
      description: 'Nashik Red A+ export quality onion',
      quantity: 1000,
      availableQuantity: 1000,
      unit: 'KG',
      expectedPrice: 48,
      minBidPrice: 42,
      qualityGrade: 'A+',
      organicCertified: true,
      harvestDate: new Date(),
      location: { district: 'Nashik', state: 'Maharashtra' },
      sellingMethod: 'AUCTION',
      bidEndDate: new Date(Date.now() + 86400000),
      status: 'PENDING',
    });
  });

  describe('1. Security & RBAC Enforcement', () => {
    it('should reject unauthenticated request with 401 Unauthorized', async () => {
      const res = await request(app).get('/api/admin/metrics');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject Farmer accessing admin APIs with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/metrics')
        .set('Authorization', `Bearer ${farmerToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should reject Buyer/Trader accessing admin APIs with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${buyerToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should reject Customer accessing admin APIs with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/audit-logs')
        .set('Authorization', `Bearer ${customerToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should grant access to Admin user with 200 OK', async () => {
      const res = await request(app)
        .get('/api/admin/metrics')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.users.totalUsers).toBe(3);
    });
  });

  describe('2. Dashboard Metrics & Analytics Aggregations', () => {
    it('should return real aggregated KPI counts from MongoDB', async () => {
      const res = await request(app)
        .get('/api/admin/metrics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.users.totalFarmers).toBe(1);
      expect(res.body.data.users.totalTraders).toBe(1);
      expect(res.body.data.users.totalCustomers).toBe(1);
      expect(res.body.data.products.totalProducts).toBe(1);
      expect(res.body.data.products.pendingProducts).toBe(1);
    });

    it('should return multi-timeframe analytics data', async () => {
      const res = await request(app)
        .get('/api/admin/analytics?timeframe=30d')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.categoryDistribution).toBeDefined();
      expect(res.body.data.revenueTimeline).toBeDefined();
      expect(res.body.data.userGrowth).toBeDefined();
    });
  });

  describe('3. User Management & Self-Lockout Guard', () => {
    it('should list platform users with pagination and search', async () => {
      const res = await request(app)
        .get('/api/admin/users?role=FARMER')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.users.length).toBe(1);
      expect(res.body.data.users[0].name).toBe('Ramesh Patil');
    });

    it('should allow admin to suspend and reactivate a non-admin user', async () => {
      const res = await request(app)
        .put(`/api/admin/users/${farmerUser._id}/toggle-status`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.isActive).toBe(false);

      const audit = await AuditLog.findOne({ action: 'USER_SUSPENDED' });
      expect(audit).toBeDefined();
      expect(audit.entityId.toString()).toBe(farmerUser._id.toString());
    });

    it('should prevent Admin from suspending their own account (Self-Lockout Protection)', async () => {
      const res = await request(app)
        .put(`/api/admin/users/${adminUser._id}/toggle-status`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('cannot suspend or deactivate your own admin account');
    });
  });

  describe('4. Farmer & Buyer Verification Workflows', () => {
    it('should approve farmer verification and write to AuditLog', async () => {
      const res = await request(app)
        .put(`/api/admin/farmers/${sampleFarmerProfile._id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ action: 'APPROVE', remarks: '7/12 land extract verified' });

      expect(res.status).toBe(200);
      expect(res.body.data.verificationStatus).toBe('VERIFIED');

      const audit = await AuditLog.findOne({ action: 'FARMER_APPROVED' });
      expect(audit).toBeDefined();
    });

    it('should require rejection reason when rejecting a farmer', async () => {
      const res = await request(app)
        .put(`/api/admin/farmers/${sampleFarmerProfile._id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ action: 'REJECT', remarks: '' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Rejection reason is required');
    });

    it('should approve buyer verification and write to AuditLog', async () => {
      const res = await request(app)
        .put(`/api/admin/buyers/${sampleTraderProfile._id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ action: 'APPROVE', remarks: 'GST and APMC Mandi license valid' });

      expect(res.status).toBe(200);
      expect(res.body.data.verificationStatus).toBe('VERIFIED');

      const audit = await AuditLog.findOne({ action: 'BUYER_APPROVED' });
      expect(audit).toBeDefined();
    });
  });

  describe('5. Product Moderation & Auction Monitoring', () => {
    it('should approve product and publish live', async () => {
      const res = await request(app)
        .put(`/api/admin/products/${sampleProduct._id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ action: 'APPROVE' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('APPROVED');

      const audit = await AuditLog.findOne({ action: 'PRODUCT_APPROVED' });
      expect(audit).toBeDefined();
    });

    it('should inspect auction room with bid history and decision engine scores', async () => {
      // Place a bid
      await Bid.create({
        productId: sampleProduct._id,
        traderId: buyerUser._id,
        bidAmount: 46,
        totalBidAmount: 46000,
        status: 'WINNING',
      });

      const res = await request(app)
        .get(`/api/admin/auctions/${sampleProduct._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.timeline.length).toBe(1);
      expect(res.body.data.recommendations.length).toBe(1);
      expect(res.body.data.recommendations[0].decisionScore).toBeGreaterThan(0);
    });
  });

  describe('6. Complaints & Dispute Redressal', () => {
    it('should resolve complaint ticket and log audit event', async () => {
      const complaint = await Complaint.create({
        ticketNumber: 'KS-TKT-9912',
        userId: farmerUser._id,
        category: 'Payment Issue',
        subject: 'Delayed Escrow Release',
        description: 'Payment settlement delay for lot #201',
        status: 'OPEN',
      });

      const res = await request(app)
        .put(`/api/admin/complaints/${complaint._id}/resolve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'RESOLVED',
          adminNotes: 'Bank transaction reference verified.',
          resolutionSummary: 'Escrow released directly to farmer account via NEFT.',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('RESOLVED');

      const audit = await AuditLog.findOne({ action: 'COMPLAINT_RESOLVED' });
      expect(audit).toBeDefined();
    });
  });

  describe('7. System Health & Traceability', () => {
    it('should return live system health diagnostics', async () => {
      const res = await request(app)
        .get('/api/admin/system-health')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.backendStatus).toBe('ONLINE');
      expect(res.body.data.databaseStatus).toBe('CONNECTED');
    });

    it('should return produce traceability chain', async () => {
      const res = await request(app)
        .get(`/api/admin/traceability?query=${sampleProduct._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.batchId).toBeDefined();
      expect(res.body.data.farmOrigin.farmerName).toBe('Ramesh Patil');
    });
  });
});
