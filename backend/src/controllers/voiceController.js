const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

const numberWords = { one: 1, two: 2, three: 3, four: 4, five: 5, दस: 10, तीन: 3, चार: 4, पाच: 5 };
const cropAliases = { कांदा: 'Onion', प्याज: 'Onion', onion: 'Onion', tomato: 'Tomato', टमाटर: 'Tomato', टोमॅटो: 'Tomato', wheat: 'Wheat', गहू: 'Wheat', गेहूं: 'Wheat', potato: 'Potato', बटाटा: 'Potato', आलू: 'Potato' };

const parseProduceVoice = (req, res, next) => {
  try {
    const text = String(req.body?.text || '').trim();
    if (!text) return next(new ApiError(400, 'Voice transcript is required.'));
    const lower = text.toLowerCase();
    const cropEntry = Object.entries(cropAliases).find(([alias]) => lower.includes(alias.toLowerCase()));
    const quantityMatch = lower.match(/(\d+(?:\.\d+)?)\s*(kg|kgs|किलो|किलोग्राम|ton|tons|टन|quintal|क्विंटल)/i);
    const quantity = quantityMatch ? Number(quantityMatch[1]) : Object.entries(numberWords).find(([word]) => lower.includes(word))?.[1] || null;
    const rawUnit = quantityMatch?.[2]?.toLowerCase();
    const unit = rawUnit?.includes('ton') || rawUnit === 'टन' ? 'TON' : rawUnit?.includes('quintal') || rawUnit === 'क्विंटल' ? 'QUINTAL' : 'KG';
    const daysMatch = lower.match(/(\d+)\s*(day|days|दिवस|दिन)/i);
    const parsed = { crop: cropEntry?.[1] || '', quantity, unit, availableInDays: daysMatch ? Number(daysMatch[1]) : null, transcript: text };
    const missing = []; if (!parsed.crop) missing.push('crop'); if (!parsed.quantity) missing.push('quantity');
    return res.status(200).json(new ApiResponse(200, { parsed, needsConfirmation: true, missing }, 'Review the extracted details before creating a listing.'));
  } catch (error) { return next(error); }
};

module.exports = { parseProduceVoice };