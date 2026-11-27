const cropAdvisoryService = require('../services/cropAdvisoryService');
const DiseaseReport = require('../models/DiseaseReport');
const SoilCard = require('../models/SoilCard');

/**
 * AI Crop Disease Diagnosis
 * POST /api/advisory/diagnose-crop
 */
const diagnoseCrop = async (req, res, next) => {
  try {
    const { cropName, imageUrl, sampleKey } = req.body;
    const result = await cropAdvisoryService.diagnoseCropImage(cropName, imageUrl, sampleKey);

    // Save report if user is authenticated
    if (req.user) {
      try {
        await DiseaseReport.create({
          userId: req.user._id,
          cropName: result.cropName,
          imageUrl: result.imageUrl,
          diagnosis: result.diagnosis,
        });
      } catch (err) {
        console.error('Non-critical: Failed to save disease report to DB:', err.message);
      }
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 30-Day AI Mandi Price Prediction
 * GET /api/advisory/price-forecast
 */
const getPriceForecast = async (req, res, next) => {
  try {
    const { crop = 'Tomato', mandi = 'Lasalgaon APMC', days = 30 } = req.query;
    const forecast = await cropAdvisoryService.generatePriceForecast(crop, mandi, parseInt(days));

    res.status(200).json({
      success: true,
      data: forecast,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Multi-Mandi Live Arbitrage Rates Feed
 * GET /api/advisory/mandi-rates
 */
const getMandiRates = async (req, res, next) => {
  try {
    const { category, state, search } = req.query;
    const data = await cropAdvisoryService.getLiveMandiRates(category, state, search);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Soil Health NPK & Fertilizer Calculator
 * POST /api/advisory/soil-recommendation
 */
const getSoilRecommendation = async (req, res, next) => {
  try {
    const recommendation = await cropAdvisoryService.calculateSoilRecommendation(req.body);

    if (req.user) {
      try {
        await SoilCard.create({
          userId: req.user._id,
          farmerName: recommendation.farmerName,
          farmLocation: recommendation.farmLocation,
          soilType: recommendation.soilType,
          targetCrop: recommendation.targetCrop,
          farmAreaAcres: recommendation.farmAreaAcres,
          parameters: {
            ph: recommendation.parameters.ph,
            organicCarbonPercent: recommendation.parameters.organicCarbonPercent,
            nitrogenKgPerHa: recommendation.parameters.nitrogenKgPerHa,
            phosphorusKgPerHa: recommendation.parameters.phosphorusKgPerHa,
            potassiumKgPerHa: recommendation.parameters.potassiumKgPerHa,
          },
          healthRating: recommendation.healthRating,
          fertilizerRecommendations: recommendation.fertilizerRecommendations,
          organicAmendments: recommendation.organicAmendments,
          cropRotationAdvice: recommendation.cropRotationAdvice,
        });
      } catch (err) {
        console.error('Non-critical: Failed to save soil card to DB:', err.message);
      }
    }

    res.status(200).json({
      success: true,
      data: recommendation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Government Schemes & Subsidies
 * GET /api/advisory/schemes
 */
const getSchemes = async (req, res, next) => {
  try {
    const { category, state } = req.query;
    const schemes = await cropAdvisoryService.getGovernmentSchemes(category, state);

    res.status(200).json({
      success: true,
      data: schemes,
    });
  } catch (error) {
    next(error);
  }
};

const { processAssistantQuery } = require('../services/aiAssistantService');

/**
 * KrishiSevak Multilingual Assistant (Backward compatibility endpoint)
 * POST /api/advisory/ask-sahayak
 */
const askAssistant = async (req, res, next) => {
  try {
    const { query, message, language = 'en' } = req.body;
    const userQuery = query || message || '';
    const result = await processAssistantQuery({
      message: userQuery,
      language,
      user: req.user || null,
    });

    res.status(200).json({
      success: true,
      data: {
        query: userQuery,
        language,
        response: result.reply,
        answer: result.reply,
        reply: result.reply,
        suggestedActions: result.suggestedActions,
        suggestedAction: result.suggestedActions?.[0] || null,
        draftListing: result.draftListing,
        calculationBreakdown: result.calculationBreakdown,
        provider: result.provider,
        timestamp: result.timestamp,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  diagnoseCrop,
  getPriceForecast,
  getMandiRates,
  getSoilRecommendation,
  getSchemes,
  askAssistant,
};
