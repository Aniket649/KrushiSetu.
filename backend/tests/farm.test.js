const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');

const boundary = [
  { latitude: 19.1000, longitude: 75.1000 },
  { latitude: 19.1000, longitude: 75.1100 },
  { latitude: 19.1100, longitude: 75.1100 },
  { latitude: 19.1100, longitude: 75.1000 },
];

const registerFarmer = async (mobile) => {
  const response = await request(app).post('/api/auth/register').send({
    name: 'Test Farmer', mobile, password: 'password123', role: 'FARMER',
  });
  return response.body.data.token;
};

beforeAll(async () => { await connectTestDB(); });
afterAll(async () => { await closeTestDB(); });
beforeEach(async () => { await clearTestDB(); });

describe('Farm mapping API', () => {
  it('creates and measures a farm from GPS boundary points', async () => {
    const token = await registerFarmer('9890123001');
    const createResponse = await request(app).post('/api/farms').set('Authorization', `Bearer ${token}`).send({
      farmName: 'Test Field', location: boundary[0], boundary, currentCrop: 'Soybean', areaUnit: 'acres',
    });

    expect(createResponse.statusCode).toBe(201);
    expect(createResponse.body.data.areaSqMeters).toBeGreaterThan(0);
    expect(createResponse.body.data.areaAcres).toBeGreaterThan(0);

    const measureResponse = await request(app).post(`/api/farms/${createResponse.body.data._id}/measure`).set('Authorization', `Bearer ${token}`).send({ boundary });
    expect(measureResponse.statusCode).toBe(200);
    expect(measureResponse.body.data.boundary).toHaveLength(4);
  });

  it('does not allow a second farmer to access the farm', async () => {
    const ownerToken = await registerFarmer('9890123002');
    const otherToken = await registerFarmer('9890123003');
    const createResponse = await request(app).post('/api/farms').set('Authorization', `Bearer ${ownerToken}`).send({
      farmName: 'Private Field', location: boundary[0], boundary,
    });

    const accessResponse = await request(app).get(`/api/farms/${createResponse.body.data._id}`).set('Authorization', `Bearer ${otherToken}`);
    expect(accessResponse.statusCode).toBe(404);
  });

  it('rejects duplicate boundary points', async () => {
    const token = await registerFarmer('9890123004');
    const response = await request(app).post('/api/farms').set('Authorization', `Bearer ${token}`).send({
      farmName: 'Invalid Field', location: boundary[0], boundary: [boundary[0], boundary[0], boundary[1]],
    });
    expect(response.statusCode).toBe(400);
  });
});