const Product = require('../models/Product');
const Bid = require('../models/Bid');
const FarmerProfile = require('../models/FarmerProfile');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { getCropPriceIntelligence } = require('../services/priceIntelligenceService');

/**
 * Public Marketplace: Search, Filter, and Sort Agricultural Products
 */
const getMarketplaceProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      state,
      district,
      minPrice,
      maxPrice,
      qualityGrade,
      organicCertified,
      sellingMethod,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    // Build filter query
    const query = {
      status: { $in: ['APPROVED', 'LIVE', 'BIDDING', 'SOLD'] },
    };

    // Text search on title, variety, description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { variety: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.district': { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (state && state !== 'All') {
      query['location.state'] = state;
    }

    if (district && district !== 'All') {
      query['location.district'] = { $regex: district, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      query.minBidPrice = {};
      if (minPrice) query.minBidPrice.$gte = Number(minPrice);
      if (maxPrice) query.minBidPrice.$lte = Number(maxPrice);
    }

    if (qualityGrade && qualityGrade !== 'All') {
      query.qualityGrade = qualityGrade;
    }

    if (organicCertified === 'true') {
      query.organicCertified = true;
    }

    if (sellingMethod) {
      query.sellingMethod = sellingMethod;
    }

    // Build Sort options
    let sortOptions = { createdAt: -1 }; // default newest
    if (sort === 'lowest_price') {
      sortOptions = { minBidPrice: 1 };
    } else if (sort === 'highest_price') {
      sortOptions = { expectedPrice: -1 };
    } else if (sort === 'highest_bid') {
      sortOptions = { currentHighestBid: -1 };
    } else if (sort === 'ending_soon') {
      sortOptions = { bidEndDate: 1 };
    }

    const pageNumber = Number(page) || 1;
    const pageSize = Number(limit) || 12;
    const skip = (pageNumber - 1) * pageSize;

    const totalCount = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('farmerId', 'name avatar trustScore')
      .populate('highestBidderId', 'name trustScore')
      .sort(sortOptions)
      .skip(skip)
      .limit(pageSize);

    res.status(200).json(
      new ApiResponse(
        200,
        {
          products,
          pagination: {
            currentPage: pageNumber,
            totalPages: Math.ceil(totalCount / pageSize),
            totalCount,
            pageSize,
          },
        },
        'Marketplace produce listings retrieved.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed product view with live bids and price intelligence
 */
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id)
      .populate('farmerId', 'name mobile avatar trustScore preferredLanguage')
      .populate('highestBidderId', 'name trustScore');

    if (!product) {
      return next(new ApiError(404, 'Product listing not found.'));
    }

    // Increment view count
    product.viewsCount = (product.viewsCount || 0) + 1;
    await product.save();

    // Fetch farmer profile details
    const farmerProfile = await FarmerProfile.findOne({ userId: product.farmerId._id });

    // Fetch recent bids
    const bids = await Bid.find({ productId: id })
      .populate('traderId', 'name avatar trustScore')
      .sort({ bidAmount: -1 });

    // Fetch price intelligence for this crop
    const priceIntelligence = await getCropPriceIntelligence(
      product.category,
      product.title,
      product.location
    );

    res.status(200).json(
      new ApiResponse(
        200,
        {
          product,
          farmerProfile,
          bids,
          priceIntelligence,
        },
        'Product details retrieved.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Upload multiple product images
 */
const uploadProductImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next(new ApiError(400, 'No image files uploaded.'));
    }

    const host = req.get('host');
    const protocol = req.protocol;

    const imageUrls = req.files.map((file) => {
      return `${protocol}://${host}/uploads/${file.filename}`;
    });

    res.status(200).json(
      new ApiResponse(200, { imageUrls }, 'Images uploaded successfully.')
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Crop Price Intelligence Endpoint
 */
const getPriceIntelligence = async (req, res, next) => {
  try {
    const { category = 'Vegetables', title = 'Tomato', state, district } = req.query;
    const intelligence = await getCropPriceIntelligence(category, title, { state, district });
    res.status(200).json(new ApiResponse(200, intelligence, 'Price intelligence calculated.'));
  } catch (error) {
    next(error);
  }
};

/**
 * Public Produce Passport & Safe Traceability (Section 12)
 * Returns sanitized batch information for QR scanners without exposing private credentials, phone numbers, or tokens.
 */
const getProducePassport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const mongoose = require('mongoose');

    let product = null;
    if (mongoose.isValidObjectId(id)) {
      product = await Product.findById(id).populate('farmerId', 'name trustScore');
    } else {
      // Look up by title or partial ID
      product = await Product.findOne({
        $or: [
          { _id: id.length === 24 ? id : null },
          { title: { $regex: id, $options: 'i' } },
        ].filter(Boolean),
      }).populate('farmerId', 'name trustScore');
    }

    if (!product) {
      return next(new ApiError(404, 'Produce batch passport not found.'));
    }

    const cropCode = (product.title || 'CROP').slice(0, 3).toUpperCase();
    const year = new Date(product.harvestDate || Date.now()).getFullYear();
    const batchId = `KS-${cropCode}-${year}-${product._id.toString().slice(-6).toUpperCase()}`;

    const safePassport = {
      batchId,
      productId: product._id,
      crop: product.title,
      category: product.category,
      variety: product.variety || 'Standard Local Hybrid',
      qualityGrade: product.qualityGrade || 'A',
      organicCertified: Boolean(product.organicCertified),
      harvestDate: product.harvestDate,
      lotQuantity: `${product.quantity} ${product.unit}`,
      status: product.status,
      origin: {
        district: product.location?.district || 'Nashik',
        state: product.location?.state || 'Maharashtra',
      },
      farmerDisplayName: product.farmerId?.name || 'Verified KrushiSetu Farmer',
      trustScore: product.farmerId?.trustScore || 95,
      qualityVerified: ['APPROVED', 'LIVE', 'BIDDING', 'SOLD', 'COMPLETED'].includes(product.status),
      passportGeneratedAt: new Date(),
    };

    res.status(200).json(new ApiResponse(200, safePassport, 'Verified produce passport retrieved.'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMarketplaceProducts,
  getProductById,
  uploadProductImages,
  getPriceIntelligence,
  getProducePassport,
};
