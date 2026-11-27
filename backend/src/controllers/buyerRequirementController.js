const BuyerRequirement = require('../models/BuyerRequirement');
const TraderProfile = require('../models/TraderProfile');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

const parseDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new ApiError(400, 'Required by must be a valid date.');
  return date;
};

const parseNumber = (value, label, required = false) => {
  if ((value === undefined || value === null || value === '') && !required) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new ApiError(400, `${label} must be a valid non-negative number.`);
  return number;
};

const getBuyerLocation = async (buyerId) => {
  const profile = await TraderProfile.findOne({ userId: buyerId }).lean();
  return { city: profile?.city || '', district: profile?.district || '', state: profile?.state || '' };
};

const buildPayload = async (req, existing = {}) => {
  const body = req.body || {};
  const crop = String(body.crop ?? existing.crop ?? '').trim();
  if (crop.length < 2) throw new ApiError(400, 'Crop name is required.');
  const quantityRequired = parseNumber(body.quantityRequired ?? existing.quantityRequired, 'Required quantity', true);
  if (quantityRequired <= 0) throw new ApiError(400, 'Required quantity must be greater than zero.');
  const requiredBy = parseDate(body.requiredBy ?? existing.requiredBy);
  if (requiredBy < new Date(Date.now() - 24 * 60 * 60 * 1000)) throw new ApiError(400, 'Required by cannot be in the past.');

  let location = body.location || existing.location;
  if (!location || !location.district || !location.state) location = await getBuyerLocation(req.user._id);
  if (!location.district || !location.state) throw new ApiError(400, 'District and state are required for a buyer requirement.');

  return {
    crop,
    variety: String(body.variety ?? existing.variety ?? '').trim(),
    quantityRequired,
    unit: String(body.unit ?? existing.unit ?? 'KG').toUpperCase(),
    grade: String(body.grade ?? existing.grade ?? 'A').trim(),
    requiredBy,
    maximumPrice: parseNumber(body.maximumPrice ?? existing.maximumPrice, 'Maximum price'),
    location: {
      village: String(location.village || '').trim(),
      taluka: String(location.taluka || '').trim(),
      district: String(location.district || '').trim(),
      state: String(location.state || '').trim(),
      coordinates: location.coordinates ? { latitude: location.coordinates.latitude ?? null, longitude: location.coordinates.longitude ?? null } : undefined,
    },
    deliveryPreference: body.deliveryPreference || existing.deliveryPreference || 'PLATFORM_LOGISTICS',
    notes: String(body.notes ?? existing.notes ?? '').trim(),
    status: existing.status || 'OPEN',
  };
};

const publicProjection = '-location.coordinates -buyerId';

const listRequirements = async (req, res, next) => {
  try {
    const { mine, crop, district, state, status = 'OPEN' } = req.query;
    const query = {};
    if (mine === 'true') query.buyerId = req.user._id;
    else query.status = status;
    if (crop) query.crop = { $regex: String(crop).trim(), $options: 'i' };
    if (district) query['location.district'] = { $regex: String(district).trim(), $options: 'i' };
    if (state) query['location.state'] = { $regex: String(state).trim(), $options: 'i' };
    const requirements = await BuyerRequirement.find(query).select(mine === 'true' ? '' : publicProjection).sort({ requiredBy: 1, createdAt: -1 }).limit(100);
    res.status(200).json(new ApiResponse(200, requirements, 'Buyer requirements retrieved.'));
  } catch (error) { next(error); }
};

const getRequirement = async (req, res, next) => {
  try {
    const requirement = await BuyerRequirement.findOne({ _id: req.params.id, $or: [{ status: 'OPEN' }, { buyerId: req.user?._id }] }).select(publicProjection);
    if (!requirement) return next(new ApiError(404, 'Buyer requirement not found.'));
    return res.status(200).json(new ApiResponse(200, requirement, 'Buyer requirement retrieved.'));
  } catch (error) { return next(error); }
};

const createRequirement = async (req, res, next) => {
  try {
    const requirement = await BuyerRequirement.create({ buyerId: req.user._id, ...(await buildPayload(req)) });
    return res.status(201).json(new ApiResponse(201, requirement, 'Buyer requirement created.'));
  } catch (error) { return next(error); }
};

const updateRequirement = async (req, res, next) => {
  try {
    const requirement = await BuyerRequirement.findOne({ _id: req.params.id, buyerId: req.user._id });
    if (!requirement) return next(new ApiError(404, 'Buyer requirement not found or unauthorized.'));
    if (!['DRAFT', 'OPEN', 'PARTIALLY_FILLED'].includes(requirement.status)) return next(new ApiError(400, 'This requirement can no longer be edited.'));
    Object.assign(requirement, await buildPayload(req, requirement));
    await requirement.save();
    return res.status(200).json(new ApiResponse(200, requirement, 'Buyer requirement updated.'));
  } catch (error) { return next(error); }
};

const deleteRequirement = async (req, res, next) => {
  try {
    const requirement = await BuyerRequirement.findOneAndUpdate({ _id: req.params.id, buyerId: req.user._id, status: { $in: ['DRAFT', 'OPEN', 'PARTIALLY_FILLED'] } }, { $set: { status: 'CANCELLED' } }, { new: true });
    if (!requirement) return next(new ApiError(404, 'Buyer requirement not found or cannot be cancelled.'));
    return res.status(200).json(new ApiResponse(200, requirement, 'Buyer requirement cancelled.'));
  } catch (error) { return next(error); }
};

module.exports = { listRequirements, getRequirement, createRequirement, updateRequirement, deleteRequirement };