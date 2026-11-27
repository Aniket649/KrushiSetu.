const ProduceListing = require('../models/ProduceListing');
const BuyerRequirement = require('../models/BuyerRequirement');

const unitToKg = { KG: 1, QUINTAL: 100, TON: 1000, CRATE: 20, BAG: 50, PIECES: 1 };

const toKg = (quantity, unit) => Number(quantity || 0) * (unitToKg[unit] || 1);

const distanceKm = (first, second) => {
  if (!first?.latitude || !first?.longitude || !second?.latitude || !second?.longitude) return null;
  const radians = (value) => value * Math.PI / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const a = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(radians(first.latitude)) * Math.cos(radians(second.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const scoreMatch = (listing, requirement) => {
  const reasons = [];
  const cropMatch = listing.crop.toLowerCase() === requirement.crop.toLowerCase();
  const varietyMatch = !listing.variety || !requirement.variety || listing.variety.toLowerCase() === requirement.variety.toLowerCase();
  const gradeMatch = !listing.grade || !requirement.grade || listing.grade.toLowerCase() === requirement.grade.toLowerCase();
  const quantityKg = toKg(listing.quantity, listing.unit);
  const requiredKg = toKg(requirement.quantityRequired, requirement.unit);
  const quantityMatch = quantityKg > 0 && requiredKg > 0;
  const dateMatch = new Date(listing.availableFrom) <= new Date(requirement.requiredBy);
  const distance = distanceKm(listing.location.coordinates, requirement.location.coordinates);
  const nearby = distance === null || distance <= 150;
  if (cropMatch) reasons.push('Same crop');
  if (quantityMatch) reasons.push('Quantity available for this requirement');
  if (dateMatch) reasons.push('Availability date matches');
  if (gradeMatch) reasons.push('Compatible grade');
  if (nearby) reasons.push(distance === null ? 'Location is compatible by region' : 'Nearby location');
  const score = (cropMatch ? 40 : 0) + (quantityMatch ? 20 : 0) + (dateMatch ? 20 : 0) + (nearby ? 10 : 0) + (gradeMatch ? 10 : 0) + (varietyMatch ? 0 : -10);
  return { matchScore: Math.max(0, Math.min(100, score)), matchReasons: reasons, matchedQuantity: Math.min(quantityKg, requiredKg) / (unitToKg[requirement.unit] || 1), distance };
};

const findMatchesForListing = async (listingId) => {
  const listing = await ProduceListing.findOne({ _id: listingId, status: 'AVAILABLE' });
  if (!listing) return null;
  const requirements = await BuyerRequirement.find({ status: { $in: ['OPEN', 'PARTIALLY_FILLED'] }, crop: { $regex: `^${listing.crop}$`, $options: 'i' }, 'location.state': listing.location.state }).limit(100);
  return { listing, matches: requirements.map((requirement) => ({ requirement, ...scoreMatch(listing, requirement) })).sort((first, second) => second.matchScore - first.matchScore) };
};

module.exports = { scoreMatch, findMatchesForListing, toKg };