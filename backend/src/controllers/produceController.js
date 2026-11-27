const ProduceListing = require('../models/ProduceListing');
const Farm = require('../models/Farm');
const FarmerProfile = require('../models/FarmerProfile');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

const allowedUnits = ['KG', 'QUINTAL', 'TON', 'CRATE', 'BAG', 'PIECES'];

const parseDate = (value, label, required = false) => {
  if (!value && !required) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new ApiError(400, `${label} must be a valid date.`);
  return date;
};

const parseNumber = (value, label, required = false) => {
  if ((value === undefined || value === null || value === '') && !required) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new ApiError(400, `${label} must be a valid non-negative number.`);
  return number;
};

const getFarmerLocation = async (userId) => {
  const profile = await FarmerProfile.findOne({ userId }).lean();
  return {
    village: profile?.village || '',
    taluka: profile?.taluka || '',
    district: profile?.district || '',
    state: profile?.state || '',
  };
};

const buildPayload = async (req, existing = {}) => {
  const body = req.body || {};
  const crop = String(body.crop ?? existing.crop ?? '').trim();
  if (crop.length < 2) throw new ApiError(400, 'Crop name is required.');

  const quantity = parseNumber(body.quantity ?? existing.quantity, 'Quantity', true);
  if (quantity <= 0) throw new ApiError(400, 'Quantity must be greater than zero.');
  const unit = String(body.unit ?? existing.unit ?? 'KG').toUpperCase();
  if (!allowedUnits.includes(unit)) throw new ApiError(400, 'Please choose a supported quantity unit.');
  const availableFrom = parseDate(body.availableFrom ?? existing.availableFrom, 'Available from', true);
  if (availableFrom < new Date(Date.now() - 24 * 60 * 60 * 1000)) throw new ApiError(400, 'Available from cannot be in the past.');

  let location = body.location || existing.location;
  if (!location || !location.district || !location.state) location = await getFarmerLocation(req.user._id);
  if (!location.district || !location.state) throw new ApiError(400, 'District and state are required for a produce listing.');

  let farmId = body.farmId ?? existing.farmId ?? null;
  if (farmId) {
    const farm = await Farm.findOne({ _id: farmId, userId: req.user._id }).lean();
    if (!farm) throw new ApiError(400, 'Selected farm was not found or is not owned by you.');
    location = {
      ...location,
      coordinates: farm.location,
    };
  }

  const coordinates = location.coordinates;
  if (coordinates && ((coordinates.latitude !== null && (coordinates.latitude < -90 || coordinates.latitude > 90)) || (coordinates.longitude !== null && (coordinates.longitude < -180 || coordinates.longitude > 180)))) {
    throw new ApiError(400, 'Farm coordinates are invalid.');
  }

  return {
    crop,
    variety: String(body.variety ?? existing.variety ?? '').trim(),
    quantity,
    unit,
    grade: String(body.grade ?? existing.grade ?? 'A').trim(),
    expectedPrice: parseNumber(body.expectedPrice ?? existing.expectedPrice, 'Expected price'),
    minimumPrice: parseNumber(body.minimumPrice ?? existing.minimumPrice, 'Minimum price'),
    harvestDate: parseDate(body.harvestDate ?? existing.harvestDate, 'Harvest date'),
    availableFrom,
    farmId,
    location: {
      village: String(location.village || '').trim(),
      taluka: String(location.taluka || '').trim(),
      district: String(location.district || '').trim(),
      state: String(location.state || '').trim(),
      coordinates: coordinates ? { latitude: coordinates.latitude ?? null, longitude: coordinates.longitude ?? null } : undefined,
    },
    photos: Array.isArray(body.photos) ? body.photos.slice(0, 5).map((photo) => String(photo).trim()).filter(Boolean) : existing.photos || [],
    description: String(body.description ?? existing.description ?? '').trim(),
    status: existing.status && existing.status !== 'DRAFT' ? existing.status : 'PENDING_REVIEW',
  };
};

const publicProjection = '-location.coordinates -farmerId';

const listProduce = async (req, res, next) => {
  try {
    const { mine, crop, district, state, status = 'AVAILABLE' } = req.query;
    const query = {};
    if (mine === 'true') query.farmerId = req.user?._id;
    else query.status = status;
    if (crop) query.crop = { $regex: String(crop).trim(), $options: 'i' };
    if (district) query['location.district'] = { $regex: String(district).trim(), $options: 'i' };
    if (state) query['location.state'] = { $regex: String(state).trim(), $options: 'i' };
    const listings = await ProduceListing.find(query).select(mine === 'true' ? '' : publicProjection).sort({ availableFrom: 1, createdAt: -1 }).limit(100);
    res.status(200).json(new ApiResponse(200, listings, 'Produce listings retrieved.'));
  } catch (error) { next(error); }
};

const getProduce = async (req, res, next) => {
  try {
    const accessQuery = req.user
      ? { _id: req.params.id, $or: [{ status: 'AVAILABLE' }, { farmerId: req.user._id }] }
      : { _id: req.params.id, status: 'AVAILABLE' };
    const listing = await ProduceListing.findOne(accessQuery).select(publicProjection);
    if (!listing) return next(new ApiError(404, 'Produce listing not found.'));
    return res.status(200).json(new ApiResponse(200, listing, 'Produce listing retrieved.'));
  } catch (error) { return next(error); }
};

const createProduce = async (req, res, next) => {
  try {
    const listing = await ProduceListing.create({ farmerId: req.user._id, ...(await buildPayload(req)) });
    return res.status(201).json(new ApiResponse(201, listing, 'Produce listing submitted for review.'));
  } catch (error) { return next(error); }
};

const updateProduce = async (req, res, next) => {
  try {
    const listing = await ProduceListing.findOne({ _id: req.params.id, farmerId: req.user._id });
    if (!listing) return next(new ApiError(404, 'Produce listing not found or unauthorized.'));
    if (!['DRAFT', 'PENDING_REVIEW', 'REJECTED'].includes(listing.status)) return next(new ApiError(400, 'Only uncommitted listings can be edited.'));
    Object.assign(listing, await buildPayload(req, listing));
    await listing.save();
    return res.status(200).json(new ApiResponse(200, listing, 'Produce listing updated.'));
  } catch (error) { return next(error); }
};

const deleteProduce = async (req, res, next) => {
  try {
    const listing = await ProduceListing.findOneAndUpdate({ _id: req.params.id, farmerId: req.user._id, status: { $in: ['DRAFT', 'PENDING_REVIEW', 'REJECTED'] } }, { $set: { status: 'CANCELLED' } }, { new: true });
    if (!listing) return next(new ApiError(404, 'Produce listing not found or cannot be cancelled.'));
    return res.status(200).json(new ApiResponse(200, listing, 'Produce listing cancelled.'));
  } catch (error) { return next(error); }
};

const reviewProduce = async (req, res, next) => {
  try {
    const listing = await ProduceListing.findById(req.params.id);
    if (!listing) return next(new ApiError(404, 'Produce listing not found.'));
    const action = String(req.body.action || '').toUpperCase();
    if (!['APPROVE', 'REJECT'].includes(action)) return next(new ApiError(400, 'Review action must be APPROVE or REJECT.'));
    listing.status = action === 'APPROVE' ? 'AVAILABLE' : 'REJECTED';
    await listing.save();
    return res.status(200).json(new ApiResponse(200, listing, `Produce listing ${action.toLowerCase()}d.`));
  } catch (error) { return next(error); }
};

module.exports = { listProduce, getProduce, createProduce, updateProduce, deleteProduce, reviewProduce };