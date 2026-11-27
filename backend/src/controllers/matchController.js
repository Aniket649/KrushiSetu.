const ProduceMatch = require('../models/ProduceMatch');
const ProduceListing = require('../models/ProduceListing');
const { findMatchesForListing } = require('../services/produceMatchingService');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

const getMatches = async (req, res, next) => {
  try {
    const ownedListing = await ProduceListing.exists({ _id: req.params.id, farmerId: req.user._id });
    if (!ownedListing) return next(new ApiError(404, 'Produce listing not found or unauthorized.'));
    const result = await findMatchesForListing(req.params.id);
    if (!result) return next(new ApiError(404, 'Available produce listing not found.'));
    const matches = await Promise.all(result.matches.map(async (match) => {
      const saved = await ProduceMatch.findOneAndUpdate(
        { produceListingId: result.listing._id, buyerRequirementId: match.requirement._id },
        { $set: { matchScore: match.matchScore, matchReasons: match.matchReasons, matchedQuantity: match.matchedQuantity, distance: match.distance } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      return saved.populate('buyerRequirementId', 'crop variety quantityRequired unit grade requiredBy maximumPrice location deliveryPreference');
    }));
    return res.status(200).json(new ApiResponse(200, matches, 'Potential buyer matches calculated.'));
  } catch (error) { return next(error); }
};

const getSurplus = async (req, res, next) => {
  try {
    const ownedListing = await ProduceListing.exists({ _id: req.params.id, farmerId: req.user._id });
    if (!ownedListing) return next(new ApiError(404, 'Produce listing not found or unauthorized.'));
    const result = await findMatchesForListing(req.params.id);
    if (!result) return next(new ApiError(404, 'Available produce listing not found.'));
    const requested = result.matches.reduce((sum, match) => sum + match.matchedQuantity, 0);
    const remaining = Math.max(0, result.listing.quantity - requested);
    return res.status(200).json(new ApiResponse(200, { listingId: result.listing._id, crop: result.listing.crop, unit: result.listing.unit, listedQuantity: result.listing.quantity, potentialDemand: requested, potentialRemaining: remaining, matches: result.matches.map((match) => ({ buyerRequirementId: match.requirement._id, matchedQuantity: match.matchedQuantity, matchScore: match.matchScore, matchReasons: match.matchReasons, distance: match.distance })) }, 'Potential surplus opportunity calculated.'));
  } catch (error) { return next(error); }
};

module.exports = { getMatches, getSurplus };