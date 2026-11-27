const request = require('supertest');
const { app } = require('../src/server');
const ProduceListing = require('../src/models/ProduceListing');
const BuyerRequirement = require('../src/models/BuyerRequirement');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');

const register = async (mobile, role = 'FARMER') => {
  const response = await request(app).post('/api/auth/register').send({
    name: `${role} Test`, mobile, password: 'password123', role,
    district: 'Pune', state: 'Maharashtra', city: 'Pune', village: 'Pune', taluka: 'Haveli',
  });
  return response.body.data.token;
};

beforeAll(async () => { await connectTestDB(); });
afterAll(async () => { await closeTestDB(); });
beforeEach(async () => { await clearTestDB(); });

describe('Matching and voice parsing', () => {
  it('calculates an explainable potential match and surplus without reserving supply', async () => {
    const farmerToken = await register('9890123041');
    const buyerToken = await register('9890123042', 'BUYER');
    const availableFrom = new Date(Date.now() + 86400000).toISOString();
    const listingResponse = await request(app).post('/api/produce').set('Authorization', `Bearer ${farmerToken}`).send({ crop: 'Tomato', quantity: 2000, unit: 'KG', grade: 'A', availableFrom, location: { district: 'Pune', state: 'Maharashtra', coordinates: { latitude: 18.52, longitude: 73.85 } } });
    await ProduceListing.findByIdAndUpdate(listingResponse.body.data._id, { status: 'AVAILABLE' });
    await request(app).post('/api/buyer-requirements').set('Authorization', `Bearer ${buyerToken}`).send({ crop: 'Tomato', quantityRequired: 1500, unit: 'KG', grade: 'A', requiredBy: new Date(Date.now() + 172800000).toISOString(), location: { district: 'Pune', state: 'Maharashtra', coordinates: { latitude: 18.53, longitude: 73.86 } } });

    const matches = await request(app).get(`/api/matches/produce/${listingResponse.body.data._id}`).set('Authorization', `Bearer ${farmerToken}`);
    expect(matches.statusCode).toBe(200);
    expect(matches.body.data[0].matchScore).toBeGreaterThanOrEqual(90);
    expect(matches.body.data[0].matchReasons).toEqual(expect.arrayContaining(['Same crop', 'Compatible grade']));

    const surplus = await request(app).get(`/api/matches/surplus/${listingResponse.body.data._id}`).set('Authorization', `Bearer ${farmerToken}`);
    expect(surplus.statusCode).toBe(200);
    expect(surplus.body.data.potentialRemaining).toBe(500);
    expect((await ProduceListing.findById(listingResponse.body.data._id)).status).toBe('AVAILABLE');
  });

  it('extracts Marathi produce details but requires confirmation', async () => {
    const token = await register('9890123043');
    const response = await request(app).post('/api/voice/parse-produce').set('Authorization', `Bearer ${token}`).send({ text: 'माझ्याकडे 3 टन कांदा आहे. 10 दिवसांनी माल तयार होईल.' });
    expect(response.statusCode).toBe(200);
    expect(response.body.data.parsed.crop).toBe('Onion');
    expect(response.body.data.parsed.quantity).toBe(3);
    expect(response.body.data.parsed.unit).toBe('TON');
    expect(response.body.data.needsConfirmation).toBe(true);
  });
});