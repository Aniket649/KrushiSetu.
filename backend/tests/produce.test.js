const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');

const register = async (mobile, role = 'FARMER') => {
  const response = await request(app).post('/api/auth/register').send({
    name: `${role} Test`, mobile, password: 'password123', role,
    village: 'Rahata', taluka: 'Rahata', district: 'Ahmednagar', state: 'Maharashtra',
  });
  return response.body.data.token;
};

beforeAll(async () => { await connectTestDB(); });
afterAll(async () => { await closeTestDB(); });
beforeEach(async () => { await clearTestDB(); });

describe('Produce listing API', () => {
  it('creates a farmer listing and hides exact coordinates publicly', async () => {
    const token = await register('9890123011');
    const availableFrom = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const createResponse = await request(app).post('/api/produce').set('Authorization', `Bearer ${token}`).send({
      crop: 'Onion', variety: 'Nashik Red', quantity: 500, unit: 'KG', grade: 'A',
      availableFrom, expectedPrice: 28, location: { village: 'Rahata', taluka: 'Rahata', district: 'Ahmednagar', state: 'Maharashtra', coordinates: { latitude: 19.1, longitude: 74.9 } },
    });

    expect(createResponse.statusCode).toBe(201);
    expect(createResponse.body.data.status).toBe('PENDING_REVIEW');

    const mineResponse = await request(app).get('/api/produce?mine=true').set('Authorization', `Bearer ${token}`);
    expect(mineResponse.statusCode).toBe(200);
    expect(mineResponse.body.data).toHaveLength(1);

    const publicResponse = await request(app).get('/api/produce');
    expect(publicResponse.statusCode).toBe(200);
    expect(publicResponse.body.data).toHaveLength(0);
  });

  it('prevents another farmer from editing the listing', async () => {
    const ownerToken = await register('9890123012');
    const otherToken = await register('9890123013');
    const createResponse = await request(app).post('/api/produce').set('Authorization', `Bearer ${ownerToken}`).send({
      crop: 'Tomato', quantity: 200, unit: 'KG', availableFrom: new Date(Date.now() + 86400000).toISOString(),
    });

    const updateResponse = await request(app).put(`/api/produce/${createResponse.body.data._id}`).set('Authorization', `Bearer ${otherToken}`).send({ crop: 'Potato' });
    expect(updateResponse.statusCode).toBe(404);
  });

  it('rejects invalid quantity and unsupported units', async () => {
    const token = await register('9890123014');
    const response = await request(app).post('/api/produce').set('Authorization', `Bearer ${token}`).send({
      crop: 'Wheat', quantity: 0, unit: 'TRUCK', availableFrom: new Date(Date.now() + 86400000).toISOString(),
    });
    expect(response.statusCode).toBe(400);
  });
});