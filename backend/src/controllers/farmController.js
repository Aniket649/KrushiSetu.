const Farm = require('../models/Farm');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

const round = (value, digits = 4) => Number(value.toFixed(digits));
const unitSqMeters = { acres: 4046.8564224, hectares: 10000, guntha: 101.17141056, square_meters: 1 };

const normalizeBoundary = (boundary) => {
  if (!Array.isArray(boundary) || boundary.length < 3) throw new ApiError(400, 'Please provide at least 3 boundary points.');

  const points = boundary.map((point) => {
    const latitude = Number(point?.latitude);
    const longitude = Number(point?.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      throw new ApiError(400, 'Every boundary point must contain valid GPS coordinates.');
    }
    return { latitude, longitude };
  });

  const uniquePoints = new Set(points.map((point) => `${point.latitude.toFixed(7)},${point.longitude.toFixed(7)}`));
  if (uniquePoints.size < 3) throw new ApiError(400, 'Boundary points must be different.');
  for (let index = 1; index < points.length; index += 1) {
    if (points[index].latitude === points[index - 1].latitude && points[index].longitude === points[index - 1].longitude) {
      throw new ApiError(400, 'Duplicate adjacent boundary points are not allowed.');
    }
  }
  return points;
};

// Spherical polygon area in square metres using GPS latitude/longitude.
const calculateAreaSqMeters = (points) => {
  const earthRadius = 6378137;
  const radians = (degrees) => (degrees * Math.PI) / 180;
  let area = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    area += radians(next.longitude - current.longitude) * (2 + Math.sin(radians(current.latitude)) + Math.sin(radians(next.latitude)));
  }
  return Math.abs((area * earthRadius * earthRadius) / 2);
};

const getAreaValues = (boundary) => {
  const areaSqMeters = calculateAreaSqMeters(boundary);
  if (!Number.isFinite(areaSqMeters) || areaSqMeters < 1) throw new ApiError(400, 'The boundary area is too small or invalid. Please mark the farm again.');
  return {
    areaSqMeters: round(areaSqMeters),
    areaAcres: round(areaSqMeters / unitSqMeters.acres),
    areaHectares: round(areaSqMeters / unitSqMeters.hectares),
    areaGuntha: round(areaSqMeters / unitSqMeters.guntha),
  };
};

const getFarmPayload = (body, existing = {}) => {
  const boundary = normalizeBoundary(body.boundary ?? existing.boundary);
  const location = body.location ?? existing.location;
  const latitude = Number(location?.latitude);
  const longitude = Number(location?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new ApiError(400, 'A valid farm location is required.');
  }

  const farmName = String(body.farmName ?? existing.farmName ?? '').trim();
  if (farmName.length < 2 || farmName.length > 120) throw new ApiError(400, 'Farm name must be between 2 and 120 characters.');

  return {
    farmName,
    location: { latitude, longitude },
    boundary,
    ...getAreaValues(boundary),
    areaUnit: body.areaUnit || existing.areaUnit || 'acres',
    soilType: String(body.soilType ?? existing.soilType ?? '').trim(),
    currentCrop: String(body.currentCrop ?? existing.currentCrop ?? '').trim(),
    previousCrop: String(body.previousCrop ?? existing.previousCrop ?? '').trim(),
    irrigationType: String(body.irrigationType ?? existing.irrigationType ?? '').trim(),
    photoUrl: String(body.photoUrl ?? existing.photoUrl ?? '').trim(),
  };
};

const ownedFarmQuery = (req) => ({ _id: req.params.id, userId: req.user._id });

const listFarms = async (req, res, next) => {
  try {
    const farms = await Farm.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, farms, 'Farms retrieved successfully.'));
  } catch (error) { next(error); }
};

const getFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findOne(ownedFarmQuery(req));
    if (!farm) return next(new ApiError(404, 'Farm not found.'));
    return res.status(200).json(new ApiResponse(200, farm, 'Farm retrieved successfully.'));
  } catch (error) { return next(error); }
};

const createFarm = async (req, res, next) => {
  try {
    const farm = await Farm.create({ userId: req.user._id, ...getFarmPayload(req.body) });
    return res.status(201).json(new ApiResponse(201, farm, 'Farm created successfully.'));
  } catch (error) { return next(error); }
};

const updateFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findOne(ownedFarmQuery(req));
    if (!farm) return next(new ApiError(404, 'Farm not found.'));
    Object.assign(farm, getFarmPayload(req.body, farm));
    await farm.save();
    return res.status(200).json(new ApiResponse(200, farm, 'Farm updated successfully.'));
  } catch (error) { return next(error); }
};

const deleteFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findOneAndDelete(ownedFarmQuery(req));
    if (!farm) return next(new ApiError(404, 'Farm not found.'));
    return res.status(200).json(new ApiResponse(200, null, 'Farm deleted successfully.'));
  } catch (error) { return next(error); }
};

const measureFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findOne(ownedFarmQuery(req));
    if (!farm) return next(new ApiError(404, 'Farm not found.'));
    const boundary = normalizeBoundary(req.body.boundary);
    farm.boundary = boundary;
    Object.assign(farm, getAreaValues(boundary));
    await farm.save();
    return res.status(200).json(new ApiResponse(200, farm, 'Farm boundary measured successfully.'));
  } catch (error) { return next(error); }
};

module.exports = { listFarms, getFarm, createFarm, updateFarm, deleteFarm, measureFarm };