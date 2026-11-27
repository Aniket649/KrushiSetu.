const request = require('supertest');
const { app } = require('../src/server');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');
const ColdStorage = require('../src/models/ColdStorage');
const LogisticsBooking = require('../src/models/LogisticsBooking');

describe('Agricultural Advisory & Logistics AI Engine Tests', () => {
  let farmerToken;

  beforeAll(async () => {
    await connectTestDB();
    await clearTestDB();

    // Register a test farmer user
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Advisory Test Farmer',
        mobile: '9899123456',
        password: 'password123',
        role: 'FARMER',
        state: 'Maharashtra',
        district: 'Nashik',
      });

    farmerToken = res.body.data?.token;

    // Create a cold storage facility for testing
    await ColdStorage.create({
      name: 'Test Agro Cold Storage Hub',
      operatorName: 'Test FPC',
      contactPhone: '+91 9988776655',
      location: {
        address: 'Nashik Agro Zone',
        district: 'Nashik',
        state: 'Maharashtra',
        pincode: '422001',
      },
      totalCapacityMT: 1000,
      availableCapacityMT: 500,
      dailyRatePerQuintal: 4.0,
      suitableCrops: ['Tomato', 'Grapes', 'Onion'],
    });
  });

  test('1. AI Crop Doctor diagnoses Tomato Early Blight with confidence and treatment', async () => {
    const res = await request(app)
      .post('/api/advisory/diagnose-crop')
      .send({
        cropName: 'Tomato',
        sampleKey: 'tomato_early_blight',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.diagnosis.diseaseName).toContain('Early Blight');
    expect(res.body.data.diagnosis.confidenceScore).toBeGreaterThan(90);
    expect(res.body.data.diagnosis.organicRemedies.length).toBeGreaterThan(0);
    expect(res.body.data.diagnosis.chemicalTreatments.length).toBeGreaterThan(0);
  });

  test('2. 30-Day AI Mandi Price Prediction generates projection series and selling recommendation', async () => {
    const res = await request(app)
      .get('/api/advisory/price-forecast?crop=Tomato&days=30');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.forecastSeries.length).toBeGreaterThan(5);
    expect(res.body.data.recommendationText).toBeDefined();
    expect(res.body.data.peakProjectedPriceINR).toBeGreaterThan(0);
  });

  test('3. Multi-Mandi live rates endpoint returns verified APMC Mandis', async () => {
    const res = await request(app).get('/api/advisory/mandi-rates');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.mandis.length).toBeGreaterThan(3);
    expect(res.body.data.mandis[0]).toHaveProperty('mandiName');
    expect(res.body.data.mandis[0]).toHaveProperty('modalRate');
    expect(res.body.data.mandis[0]).toHaveProperty('krushiSetuDirectRate');
  });

  test('4. Soil Health Calculator computes NPK deficiency and fertilizer dosage in kg/acre', async () => {
    const res = await request(app)
      .post('/api/advisory/soil-recommendation')
      .send({
        farmerName: 'Ramesh Patil',
        district: 'Nashik',
        state: 'Maharashtra',
        soilType: 'Black Cotton Soil',
        targetCrop: 'Tomato',
        farmAreaAcres: 2,
        ph: 7.2,
        organicCarbonPercent: 0.55,
        nitrogenKgPerHa: 200,
        phosphorusKgPerHa: 15,
        potassiumKgPerHa: 180,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.healthRating).toBeDefined();
    expect(res.body.data.fertilizerRecommendations.length).toBeGreaterThan(0);
    expect(res.body.data.totalEstimatedFertilizerCostINR).toBeGreaterThan(0);
  });

  test('5. Government Schemes endpoint returns verified subsidy schemes', async () => {
    const res = await request(app).get('/api/advisory/schemes');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.schemes.length).toBeGreaterThan(3);
    const pmKisan = res.body.data.schemes.find((s) => s.id === 'scheme-pm-kisan');
    expect(pmKisan).toBeDefined();
  });

  test('6. Krushi Sahayak AI Assistant provides agricultural query responses', async () => {
    const res = await request(app)
      .post('/api/advisory/ask-sahayak')
      .send({
        query: 'What is the price trend for Tomato in Lasalgaon?',
        language: 'en',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.response).toBeDefined();
  });

  test('7. Cold Storage facilities and transport vehicles list properly', async () => {
    const storageRes = await request(app).get('/api/logistics/cold-storages');
    expect(storageRes.statusCode).toBe(200);
    expect(storageRes.body.data.length).toBeGreaterThan(0);

    const vehicleRes = await request(app).get('/api/logistics/vehicles');
    expect(vehicleRes.statusCode).toBe(200);
    expect(vehicleRes.body.data.length).toBeGreaterThan(0);
  });

  afterAll(async () => {
    await clearTestDB();
    await closeTestDB();
  });
});
