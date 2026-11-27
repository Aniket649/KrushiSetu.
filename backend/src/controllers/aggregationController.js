const ProduceListing = require('../models/ProduceListing');
const ProduceAggregation = require('../models/ProduceAggregation');
const BulkBid = require('../models/BulkBid');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { sendNotification } = require('../services/notificationService');

const compatibleQuery = (listing) => ({
  status: 'AVAILABLE', crop: listing.crop, variety: listing.variety, grade: listing.grade, unit: listing.unit,
  availableFrom: { $lte: new Date(listing.availableFrom.getTime() + 7 * 24 * 60 * 60 * 1000) },
  'location.district': listing.location.district,
});

const listAggregations = async (req, res, next) => {
  try {
    const aggregations = await ProduceAggregation.find({ status: { $in: ['OPEN', 'BID_RECEIVED'] } }).sort({ createdAt: -1 }).limit(100);
    res.status(200).json(new ApiResponse(200, aggregations, 'Bulk opportunities retrieved.'));
  } catch (error) { next(error); }
};

const getAggregation = async (req, res, next) => {
  try {
    const aggregation = await ProduceAggregation.findById(req.params.id).populate('farmerContributions.farmerId', 'name trustScore').populate('farmerContributions.listingId', 'crop variety grade quantity unit location');
    if (!aggregation) return next(new ApiError(404, 'Bulk opportunity not found.'));
    return res.status(200).json(new ApiResponse(200, aggregation, 'Bulk opportunity retrieved.'));
  } catch (error) { return next(error); }
};

const createFromListing = async (req, res, next) => {
  try {
    const listing = await ProduceListing.findOne({ _id: req.params.id, farmerId: req.user._id, status: 'AVAILABLE' });
    if (!listing) return next(new ApiError(404, 'Available produce listing not found or unauthorized.'));
    const matches = await ProduceListing.find(compatibleQuery(listing)).sort({ availableFrom: 1 }).limit(25);
    const contributions = matches.map((item) => ({ listingId: item._id, farmerId: item.farmerId, quantity: item.quantity }));
    const totalQuantity = contributions.reduce((sum, item) => sum + item.quantity, 0);
    const aggregation = await ProduceAggregation.create({ crop: listing.crop, variety: listing.variety, grade: listing.grade, totalQuantity, unit: listing.unit, farmerContributions: contributions, availabilityDate: listing.availableFrom, location: { district: listing.location.district, state: listing.location.state } });
    res.status(201).json(new ApiResponse(201, aggregation, 'Bulk opportunity created from compatible listings.'));
  } catch (error) { next(error); }
};

const joinAggregation = async (req, res, next) => {
  try {
    const aggregation = await ProduceAggregation.findById(req.params.id);
    if (!aggregation) return next(new ApiError(404, 'Bulk opportunity not found.'));
    const listing = await ProduceListing.findOne({ _id: req.body.listingId, farmerId: req.user._id, status: 'AVAILABLE', crop: aggregation.crop, variety: aggregation.variety, grade: aggregation.grade, unit: aggregation.unit });
    if (!listing) return next(new ApiError(400, 'Only your compatible available listing can join this bulk opportunity.'));
    if (aggregation.farmerContributions.some((item) => item.listingId.toString() === listing._id.toString())) return next(new ApiError(400, 'This listing has already joined the bulk opportunity.'));
    aggregation.farmerContributions.push({ listingId: listing._id, farmerId: req.user._id, quantity: listing.quantity });
    aggregation.totalQuantity += listing.quantity;
    await aggregation.save();
    res.status(200).json(new ApiResponse(200, aggregation, 'Produce added to the bulk opportunity.'));
  } catch (error) { next(error); }
};

const placeBulkBid = async (req, res, next) => {
  try {
    const aggregation = await ProduceAggregation.findOne({ _id: req.body.aggregationId, status: { $in: ['OPEN', 'BID_RECEIVED'] } });
    if (!aggregation) return next(new ApiError(404, 'Open bulk opportunity not found.'));
    const pricePerUnit = Number(req.body.pricePerUnit);
    if (!Number.isFinite(pricePerUnit) || pricePerUnit <= 0) return next(new ApiError(400, 'Price per unit must be greater than zero.'));
    const bid = await BulkBid.create({ buyerId: req.user._id, aggregationId: aggregation._id, pricePerUnit, totalOffer: pricePerUnit * aggregation.totalQuantity, message: String(req.body.message || '').trim() });
    aggregation.status = 'BID_RECEIVED'; await aggregation.save();
    await Promise.all(aggregation.farmerContributions.map((contribution) => sendNotification({
      userId: contribution.farmerId,
      type: 'BID',
      title: 'New Bulk Lot Bid',
      message: `A buyer proposed ₹${pricePerUnit}/${aggregation.unit} for the ${aggregation.crop} bulk lot. Review and confirm before any transaction is made.`,
      link: '/farmer/produce',
      metadata: { aggregationId: aggregation._id, bidId: bid._id },
    })));
    res.status(201).json(new ApiResponse(201, bid, 'Bulk bid submitted for farmer confirmation.'));
  } catch (error) { next(error); }
};

const listBulkBids = async (req, res, next) => {
  try {
    const query = req.user.role === 'ADMIN' ? {} : { buyerId: req.user._id };
    const bids = await BulkBid.find(query).populate('aggregationId').sort({ createdAt: -1 }).limit(100);
    res.status(200).json(new ApiResponse(200, bids, 'Bulk bids retrieved.'));
  } catch (error) { next(error); }
};

module.exports = { listAggregations, getAggregation, createFromListing, joinAggregation, placeBulkBid, listBulkBids };