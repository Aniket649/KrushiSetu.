const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe('🔐 Auth API Integration Tests', () => {
  it('should register a new Farmer with mobile and valid fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Ganesh Shinde',
        mobile: '9890123456',
        password: 'password123',
        role: 'FARMER',
        village: 'Rahata',
        taluka: 'Rahata',
        district: 'Ahmednagar',
        state: 'Maharashtra',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.mobile).toBe('9890123456');
    expect(res.body.data.user.role).toBe('FARMER');
    expect(res.body.data.token).toBeDefined();
  });

  it('should reject registration with an existing duplicate mobile number', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'User One',
      mobile: '9890123456',
      password: 'password123',
      role: 'FARMER',
    });

    const duplicateRes = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      mobile: '9890123456',
      password: 'password456',
      role: 'TRADER',
    });

    expect(duplicateRes.statusCode).toBe(400);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('should login an existing user and return a signed JWT token', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Nitin Kadam',
      mobile: '9890778899',
      password: 'password123',
      role: 'TRADER',
      businessName: 'Kadam Agro Traders',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      mobile: '9890778899',
      password: 'password123',
    });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.token).toBeDefined();
    expect(loginRes.body.data.user.role).toBe('TRADER');
  });

  it('should reject invalid passwords during login', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Nitin Kadam',
      mobile: '9890778899',
      password: 'password123',
      role: 'TRADER',
    });

    const failedLogin = await request(app).post('/api/auth/login').send({
      mobile: '9890778899',
      password: 'wrong_password',
    });

    expect(failedLogin.statusCode).toBe(401);
    expect(failedLogin.body.success).toBe(false);
  });
});
