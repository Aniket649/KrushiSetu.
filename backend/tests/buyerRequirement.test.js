const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');

const register = async (mobile, role = 'BUYER') => {
  const response = await request(app).post('/api/auth/register').send({
    name: `${role} Test`, mobile, password: 'password123', role,
    district: 'Pune', state: 'Maharashtra', city: 'Pune',
  });
  return response.body.data.token;
};

beforeAll(async () => { await connectTestDB(); });
afterAll(async () => { await closeTestDB(); });
beforeEach(async () => { await clearTestDB(); });

describe('Buyer requirement API', () => {
  it('creates a buyer requirement and returns it in the owner view', async () => {
    const token = await register('9890123021');
    const response = await request(app).post('/api/buyer-requirements').set('Authorization', `Bearer ${token}`).send({
      crop: 'Tomato', variety: 'Hybrid', quantityRequired: 1500, unit: 'KG', grade: 'A',
      requiredBy: new Date(Date.now() + 86400000).toISOString(), maximumPrice: 32,
      location: { district: 'Pune', state: 'Maharashtra', coordinates: { latitude: 18.52, longitude: 73.85 } },
    });
    expect(response.statusCode).toBe(201);
    expect(response.body.data.status).toBe('OPEN');

    const mine = await request(app).get('/api/buyer-requirements?mine=true').set('Authorization', `Bearer ${token}`);
    expect(mine.statusCode).toBe(200);
    expect(mine.body.data).toHaveLength(1);
    expect(mine.body.data[0].location.coordinates.latitude).toBe(18.52);
  });

  it('does not allow a trader to edit another buyer requirement', async () => {
    const ownerToken = await register('9890123022');
    const otherToken = await register('9890123023', 'TRADER');
    const createResponse = await request(app).post('/api/buyer-requirements').set('Authorization', `Bearer ${ownerToken}`).send({
      crop: 'Onion', quantityRequired: 500, unit: 'KG', requiredBy: new Date(Date.now() + 86400000).toISOString(),
    });
    const updateResponse = await request(app).put(`/api/buyer-requirements/${createResponse.body.data._id}`).set('Authorization', `Bearer ${otherToken}`).send({ crop: 'Potato' });
    expect(updateResponse.statusCode).toBe(404);
  });

  it('rejects a requirement with a past due date', async () => {
    const token = await register('9890123024');
    const response = await request(app).post('/api/buyer-requirements').set('Authorization', `Bearer ${token}`).send({
      crop: 'Wheat', quantityRequired: 200, unit: 'KG', requiredBy: new Date(Date.now() - 86400000).toISOString(),
    });
    expect(response.statusCode).toBe(400);
  });
});