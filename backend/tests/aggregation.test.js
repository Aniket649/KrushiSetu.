const request = require('supertest');
const { app } = require('../src/server');
const ProduceListing = require('../src/models/ProduceListing');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');

const register = async (mobile, role) => {
  const response = await request(app).post('/api/auth/register').send({
    name: `${role} Test`, mobile, password: 'password123', role,
    village: 'Rahata', taluka: 'Rahata', district: 'Ahmednagar', state: 'Maharashtra',
  });
  return response.body.data.token;
};

beforeAll(async () => { await connectTestDB(); });
afterAll(async () => { await closeTestDB(); });
beforeEach(async () => { await clearTestDB(); });

describe('Bulk aggregation API', () => {
  it('combines compatible available listings while preserving contributions', async () => {
    const farmerOne = await register('9890123031', 'FARMER');
    const farmerTwo = await register('9890123032', 'FARMER');
    const availableFrom = new Date(Date.now() + 86400000);
    const listingPayload = { crop: 'Onion', variety: 'Nashik Red', unit: 'KG', grade: 'A', availableFrom: availableFrom.toISOString(), location: { district: 'Ahmednagar', state: 'Maharashtra' } };
    const first = await request(app).post('/api/produce').set('Authorization', `Bearer ${farmerOne}`).send({ ...listingPayload, quantity: 500 });
    const second = await request(app).post('/api/produce').set('Authorization', `Bearer ${farmerTwo}`).send({ ...listingPayload, quantity: 800 });
    await ProduceListing.updateMany({}, { $set: { status: 'AVAILABLE' } });

    const aggregation = await request(app).post(`/api/aggregations/from-listing/${first.body.data._id}`).set('Authorization', `Bearer ${farmerOne}`);
    expect(aggregation.statusCode).toBe(201);
    expect(aggregation.body.data.totalQuantity).toBe(1300);
    expect(aggregation.body.data.farmerContributions).toHaveLength(2);
    expect(aggregation.body.data.farmerContributions.map((item) => item.listingId.toString())).toEqual(expect.arrayContaining([first.body.data._id, second.body.data._id]));
  });

  it('allows an authorized buyer to place a bulk bid', async () => {
    const farmer = await register('9890123033', 'FARMER');
    const buyer = await register('9890123034', 'BUYER');
    const listing = await request(app).post('/api/produce').set('Authorization', `Bearer ${farmer}`).send({ crop: 'Tomato', quantity: 1000, unit: 'KG', availableFrom: new Date(Date.now() + 86400000).toISOString(), location: { district: 'Ahmednagar', state: 'Maharashtra' } });
    await ProduceListing.findByIdAndUpdate(listing.body.data._id, { status: 'AVAILABLE' });
    const aggregation = await request(app).post(`/api/aggregations/from-listing/${listing.body.data._id}`).set('Authorization', `Bearer ${farmer}`);
    const bid = await request(app).post('/api/aggregations/bids').set('Authorization', `Bearer ${buyer}`).send({ aggregationId: aggregation.body.data._id, pricePerUnit: 25, message: 'Require delivery to Pune.' });
    expect(bid.statusCode).toBe(201);
    expect(bid.body.data.totalOffer).toBe(25000);
  });
});