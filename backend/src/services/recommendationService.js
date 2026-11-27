const { evaluateBuyerDecisions, DEFAULT_SCORING_WEIGHTS } = require('./buyerDecisionEngine');

/**
 * Buyer Recommendation Service (Delegates to centralized Buyer Decision Engine)
 */
const calculateBuyerRecommendations = async (product, bids, customWeights = {}) => {
  return await evaluateBuyerDecisions(product, bids, customWeights);
};

module.exports = {
  calculateBuyerRecommendations,
  DEFAULT_SCORING_WEIGHTS,
};
