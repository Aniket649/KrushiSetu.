const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const TraderProfile = require('../models/TraderProfile');
const CustomerProfile = require('../models/CustomerProfile');
const Product = require('../models/Product');
const Bid = require('../models/Bid');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Delivery = require('../models/Delivery');
const Review = require('../models/Review');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const ColdStorage = require('../models/ColdStorage');
const LogisticsBooking = require('../models/LogisticsBooking');
const DiseaseReport = require('../models/DiseaseReport');
const SoilCard = require('../models/SoilCard');
const Farm = require('../models/Farm');
const ProduceListing = require('../models/ProduceListing');
const BuyerRequirement = require('../models/BuyerRequirement');
const ProduceAggregation = require('../models/ProduceAggregation');
const BulkBid = require('../models/BulkBid');
const ProduceMatch = require('../models/ProduceMatch');

const seedDatabase = async () => {
  try {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Refusing to run the destructive demo seed in production.');
    }

    console.log('🌱 Starting KrushiSetu Seed Data Generation...');
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await FarmerProfile.deleteMany({});
    await TraderProfile.deleteMany({});
    await CustomerProfile.deleteMany({});
    await Product.deleteMany({});
    await Bid.deleteMany({});
    await Order.deleteMany({});
    await Payment.deleteMany({});
    await Delivery.deleteMany({});
    await Review.deleteMany({});
    await Complaint.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});
    await ColdStorage.deleteMany({});
    await LogisticsBooking.deleteMany({});
    await DiseaseReport.deleteMany({});
    await SoilCard.deleteMany({});
    await Farm.deleteMany({});
    await ProduceListing.deleteMany({});
    await BuyerRequirement.deleteMany({});
    await ProduceAggregation.deleteMany({});
    await BulkBid.deleteMany({});
    await ProduceMatch.deleteMany({});

    // 1. Create Admin
    const admin = await User.create({
      name: 'KrushiSetu Administrator',
      email: 'admin@krushisetu.in',
      mobile: '9999999999',
      password: 'admin123',
      role: 'ADMIN',
      isVerified: true,
      trustScore: 100,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    });

    // 2. Create Farmers
    const farmerUsersData = [
      {
        name: 'Ramesh Patil',
        email: 'ramesh.patil@gmail.com',
        mobile: '9822011111',
        village: 'Pimpalgaon',
        taluka: 'Niphad',
        district: 'Nashik',
        state: 'Maharashtra',
        pincode: '422209',
        landAreaAcres: 5.5,
        primaryCrops: ['Tomato', 'Onion', 'Grapes'],
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
        trustScore: 96,
      },
      {
        name: 'Balwinder Singh',
        email: 'balwinder.singh@gmail.com',
        mobile: '9822022222',
        village: 'Samrala',
        taluka: 'Khanna',
        district: 'Ludhiana',
        state: 'Punjab',
        pincode: '141401',
        landAreaAcres: 12.0,
        primaryCrops: ['Wheat', 'Basmati Rice', 'Mustard'],
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
        trustScore: 94,
      },
      {
        name: 'Suresh Gowda',
        email: 'suresh.gowda@gmail.com',
        mobile: '9822033333',
        village: 'Pandavapura',
        taluka: 'Srirangapatna',
        district: 'Mandya',
        state: 'Karnataka',
        pincode: '571434',
        landAreaAcres: 4.0,
        primaryCrops: ['Sugarcane', 'Ragi', 'Coconut'],
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
        trustScore: 91,
      },
      {
        name: 'Jayesh Patel',
        email: 'jayesh.patel@gmail.com',
        mobile: '9822044444',
        village: 'Petlad',
        taluka: 'Anand',
        district: 'Anand',
        state: 'Gujarat',
        pincode: '388450',
        landAreaAcres: 8.0,
        primaryCrops: ['Cotton', 'Groundnut', 'Cumin'],
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80',
        trustScore: 95,
      },
      {
        name: 'Rajesh Sharma',
        email: 'rajesh.sharma@gmail.com',
        mobile: '9822055555',
        village: 'Depalpur',
        taluka: 'Sanwer',
        district: 'Indore',
        state: 'Madhya Pradesh',
        pincode: '453001',
        landAreaAcres: 6.5,
        primaryCrops: ['Soybean', 'Garlic', 'Gram'],
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80',
        trustScore: 90,
      },
    ];

    const farmers = [];
    for (const data of farmerUsersData) {
      const user = await User.create({
        name: data.name,
        email: data.email,
        mobile: data.mobile,
        password: 'krushi123',
        role: 'FARMER',
        isVerified: true,
        trustScore: data.trustScore,
        avatar: data.avatar,
        preferredLanguage: 'en',
      });

      await FarmerProfile.create({
        userId: user._id,
        village: data.village,
        taluka: data.taluka,
        district: data.district,
        state: data.state,
        pincode: data.pincode,
        landAreaAcres: data.landAreaAcres,
        primaryCrops: data.primaryCrops,
        bankDetails: {
          accountHolderName: data.name,
          accountNumber: '91880011223344',
          ifscCode: 'HDFC0001234',
          bankName: 'HDFC Bank, Agri Branch',
          upiId: `${data.mobile}@upi`,
        },
        totalSalesAmount: 185000,
        completedOrdersCount: 8,
        ratingAverage: 4.8,
      });

      farmers.push(user);
    }

    // 3. Create Traders / Buyers
    const traderUsersData = [
      {
        name: 'Amit Agrawal',
        businessName: 'Agrawal Agro Trading Co. (Buyer A)',
        businessType: 'Wholesaler',
        email: 'amit.agrawal@agrawalagro.com',
        mobile: '9833011111',
        businessAddress: 'Plot 45, APMC Market Yard, Gultekdi',
        city: 'Pune',
        district: 'Pune',
        state: 'Maharashtra',
        pincode: '411037',
        gstNumber: '27AABCU9603R1ZM',
        panNumber: 'AABCU9603R',
        trustScore: 82,
        ratingAverage: 4.6,
        paymentReliabilityScore: 88,
        bidsWonCount: 34,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Vikram Mehta',
        businessName: 'Mehta Commercial Exports (Buyer B - High Bid)',
        businessType: 'Exporter',
        email: 'vikram.mehta@mehtaexports.com',
        mobile: '9833022222',
        businessAddress: '102, Vashi APMC Commercial Complex',
        city: 'Navi Mumbai',
        district: 'Thane',
        state: 'Maharashtra',
        pincode: '400703',
        gstNumber: '27BBBCU8402K1ZN',
        panNumber: 'BBBCU8402K',
        trustScore: 62,
        ratingAverage: 3.9,
        paymentReliabilityScore: 65,
        bidsWonCount: 14,
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Rajesh Kothari',
        businessName: 'Kothari Direct Agri Hub (Buyer C - Recommended)',
        businessType: 'Commission Agent',
        email: 'rajesh.kothari@kotharimandi.com',
        mobile: '9833033333',
        businessAddress: 'Shop 12, Lasalgaon APMC Yard',
        city: 'Lasalgaon',
        district: 'Nashik',
        state: 'Maharashtra',
        pincode: '422306',
        gstNumber: '27CCBCU7101L1ZO',
        panNumber: 'CCBCU7101L',
        trustScore: 96,
        ratingAverage: 4.9,
        paymentReliabilityScore: 98,
        bidsWonCount: 52,
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Harpreet Gill',
        businessName: 'Gill Agri Mills & Grain Storage',
        businessType: 'Food Processor',
        email: 'harpreet.gill@gillgrain.com',
        mobile: '9833044444',
        businessAddress: 'Grain Market Road, GT Road',
        city: 'Khanna',
        district: 'Ludhiana',
        state: 'Punjab',
        pincode: '141401',
        gstNumber: '03DABCU6201P1ZP',
        panNumber: 'DABCU6201P',
        trustScore: 90,
        ratingAverage: 4.6,
        paymentReliabilityScore: 92,
        bidsWonCount: 19,
        avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Sunil Varma',
        businessName: 'Kisan Fresh Direct Retailing',
        businessType: 'Retailer',
        email: 'sunil.varma@kisanfresh.com',
        mobile: '9833055555',
        businessAddress: 'Yeshwanthpur APMC Yard',
        city: 'Bengaluru',
        district: 'Bengaluru Urban',
        state: 'Karnataka',
        pincode: '560022',
        gstNumber: '29EABCU5101Q1ZQ',
        panNumber: 'EABCU5101Q',
        trustScore: 89,
        ratingAverage: 4.5,
        paymentReliabilityScore: 91,
        bidsWonCount: 15,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
      },
    ];

    const traders = [];
    for (const data of traderUsersData) {
      const user = await User.create({
        name: data.name,
        email: data.email,
        mobile: data.mobile,
        password: 'krushi123',
        role: 'TRADER',
        isVerified: true,
        trustScore: data.trustScore,
        avatar: data.avatar,
        preferredLanguage: 'en',
      });

      await TraderProfile.create({
        userId: user._id,
        businessName: data.businessName,
        businessType: data.businessType,
        businessAddress: data.businessAddress,
        city: data.city,
        district: data.district,
        state: data.state,
        pincode: data.pincode,
        gstNumber: data.gstNumber,
        panNumber: data.panNumber,
        mandiLicenseNumber: `LIC-MH-${Math.floor(1000 + Math.random() * 9000)}`,
        verificationStatus: 'VERIFIED',
        totalPurchasesAmount: 640000,
        totalBidsPlaced: 110,
        bidsWonCount: data.bidsWonCount,
        paymentReliabilityScore: data.paymentReliabilityScore,
        ratingAverage: data.ratingAverage,
        ratingsCount: 22,
      });

      traders.push(user);
    }

    // 4. Create Customers
    const customer = await User.create({
      name: 'Priya Deshmukh',
      email: 'priya.deshmukh@gmail.com',
      mobile: '9844011111',
      password: 'krushi123',
      role: 'CUSTOMER',
      isVerified: true,
      trustScore: 95,
      preferredLanguage: 'mr',
    });

    await CustomerProfile.create({
      userId: customer._id,
      savedAddresses: [
        {
          tag: 'Home',
          street: 'Flat 402, Green Valley Apartments, Kothrud',
          city: 'Pune',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411038',
          isDefault: true,
        },
      ],
      ordersCount: 3,
      totalSpent: 12500,
    });

    // 5. New marketplace workflow demo data. Coordinates are fictional test locations.
    const demoFarms = await Farm.create([
      {
        userId: farmers[0]._id,
        farmName: 'Demo Onion Field - North Block',
        location: { latitude: 20.0937, longitude: 73.7949 },
        boundary: [
          { latitude: 20.0937, longitude: 73.7949 },
          { latitude: 20.0947, longitude: 73.7949 },
          { latitude: 20.0947, longitude: 73.7962 },
          { latitude: 20.0937, longitude: 73.7962 },
        ],
        areaSqMeters: 13500,
        areaAcres: 3.335,
        areaHectares: 1.35,
        areaGuntha: 133.45,
        areaUnit: 'acres',
        soilType: 'Black cotton soil',
        currentCrop: 'Onion',
        previousCrop: 'Wheat',
        irrigationType: 'Drip irrigation',
      },
      {
        userId: farmers[1]._id,
        farmName: 'Demo Onion Field - East Block',
        location: { latitude: 20.0872, longitude: 73.8074 },
        boundary: [
          { latitude: 20.0872, longitude: 73.8074 },
          { latitude: 20.0881, longitude: 73.8074 },
          { latitude: 20.0881, longitude: 73.8086 },
          { latitude: 20.0872, longitude: 73.8086 },
        ],
        areaSqMeters: 10000,
        areaAcres: 2.471,
        areaHectares: 1,
        areaGuntha: 98.81,
        areaUnit: 'acres',
        soilType: 'Alluvial soil',
        currentCrop: 'Onion',
        previousCrop: 'Mustard',
        irrigationType: 'Borewell',
      },
      {
        userId: farmers[2]._id,
        farmName: 'Demo Tomato Field',
        location: { latitude: 20.1021, longitude: 73.7851 },
        boundary: [
          { latitude: 20.1021, longitude: 73.7851 },
          { latitude: 20.1029, longitude: 73.7851 },
          { latitude: 20.1029, longitude: 73.7862 },
          { latitude: 20.1021, longitude: 73.7862 },
        ],
        areaSqMeters: 8000,
        areaAcres: 1.977,
        areaHectares: 0.8,
        areaGuntha: 79.08,
        areaUnit: 'acres',
        soilType: 'Red loam',
        currentCrop: 'Tomato',
        previousCrop: 'Ragi',
        irrigationType: 'Sprinkler',
      },
    ]);

    const availableFrom = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const produceListings = await ProduceListing.create([
      {
        farmerId: farmers[0]._id,
        farmId: demoFarms[0]._id,
        crop: 'Onion',
        variety: 'Demo Red Onion',
        quantity: 500,
        unit: 'KG',
        grade: 'A',
        expectedPrice: 32,
        minimumPrice: 26,
        availableFrom,
        location: { village: 'Demo Pimpalgaon', taluka: 'Demo Niphad', district: 'Nashik', state: 'Maharashtra', coordinates: { latitude: 20.0937, longitude: 73.7949 } },
        description: 'Fictional demo listing for the farmer-to-buyer workflow.',
        status: 'AVAILABLE',
      },
      {
        farmerId: farmers[1]._id,
        farmId: demoFarms[1]._id,
        crop: 'Onion',
        variety: 'Demo Red Onion',
        quantity: 800,
        unit: 'KG',
        grade: 'A',
        expectedPrice: 31,
        minimumPrice: 25,
        availableFrom,
        location: { village: 'Demo Samrala', taluka: 'Demo Khanna', district: 'Nashik', state: 'Maharashtra', coordinates: { latitude: 20.0872, longitude: 73.8074 } },
        description: 'Fictional demo listing for aggregation testing.',
        status: 'AVAILABLE',
      },
      {
        farmerId: farmers[2]._id,
        farmId: demoFarms[2]._id,
        crop: 'Tomato',
        variety: 'Demo Hybrid Tomato',
        quantity: 300,
        unit: 'KG',
        grade: 'A',
        expectedPrice: 28,
        minimumPrice: 22,
        availableFrom,
        location: { village: 'Demo Pandavapura', taluka: 'Demo Srirangapatna', district: 'Nashik', state: 'Maharashtra', coordinates: { latitude: 20.1021, longitude: 73.7851 } },
        description: 'Fictional demo tomato listing.',
        status: 'AVAILABLE',
      },
    ]);

    const requiredBy = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const buyerRequirements = await BuyerRequirement.create([
      {
        buyerId: traders[0]._id,
        crop: 'Onion',
        variety: 'Demo Red Onion',
        quantityRequired: 1200,
        unit: 'KG',
        grade: 'A',
        requiredBy,
        maximumPrice: 35,
        location: { district: 'Nashik', state: 'Maharashtra', coordinates: { latitude: 18.5204, longitude: 73.8567 } },
        deliveryPreference: 'PLATFORM_LOGISTICS',
        notes: 'Fictional Buyer A requirement for matching and surplus testing.',
        status: 'OPEN',
      },
      {
        buyerId: traders[2]._id,
        crop: 'Onion',
        variety: 'Demo Red Onion',
        quantityRequired: 500,
        unit: 'KG',
        grade: 'A',
        requiredBy,
        maximumPrice: 34,
        location: { district: 'Nashik', state: 'Maharashtra', coordinates: { latitude: 20.0748, longitude: 73.785 }, },
        deliveryPreference: 'BUYER_PICKUP',
        notes: 'Fictional Buyer B requirement for matching testing.',
        status: 'OPEN',
      },
      {
        buyerId: traders[1]._id,
        crop: 'Tomato',
        variety: 'Demo Hybrid Tomato',
        quantityRequired: 300,
        unit: 'KG',
        grade: 'A',
        requiredBy,
        maximumPrice: 30,
        location: { district: 'Nashik', state: 'Maharashtra', coordinates: { latitude: 19.9975, longitude: 73.7898 } },
        deliveryPreference: 'FARM_DELIVERY',
        notes: 'Fictional Buyer C requirement for tomato matching.',
        status: 'OPEN',
      },
    ]);

    await ProduceMatch.create([
      { produceListingId: produceListings[0]._id, buyerRequirementId: buyerRequirements[0]._id, matchScore: 100, matchReasons: ['Same crop', 'Quantity available for this requirement', 'Availability date matches', 'Compatible grade', 'Nearby location'], matchedQuantity: 500, distance: 117 },
      { produceListingId: produceListings[1]._id, buyerRequirementId: buyerRequirements[0]._id, matchScore: 100, matchReasons: ['Same crop', 'Quantity available for this requirement', 'Availability date matches', 'Compatible grade', 'Nearby location'], matchedQuantity: 800, distance: 118 },
      { produceListingId: produceListings[2]._id, buyerRequirementId: buyerRequirements[2]._id, matchScore: 100, matchReasons: ['Same crop', 'Quantity available for this requirement', 'Availability date matches', 'Compatible grade', 'Nearby location'], matchedQuantity: 300, distance: 10 },
    ]);

    const onionAggregation = await ProduceAggregation.create({
      crop: 'Onion',
      variety: 'Demo Red Onion',
      grade: 'A',
      totalQuantity: 2000,
      unit: 'KG',
      farmerContributions: [
        { listingId: produceListings[0]._id, farmerId: farmers[0]._id, quantity: 500 },
        { listingId: produceListings[1]._id, farmerId: farmers[1]._id, quantity: 800 },
        { listingId: produceListings[2]._id, farmerId: farmers[2]._id, quantity: 700 },
      ],
      availabilityDate: availableFrom,
      location: { district: 'Nashik', state: 'Maharashtra' },
      status: 'BID_RECEIVED',
    });

    await BulkBid.create({ buyerId: traders[0]._id, aggregationId: onionAggregation._id, pricePerUnit: 33, totalOffer: 66000, message: 'Fictional demo bulk offer awaiting farmer confirmation.' });
    await Notification.create([
      { userId: farmers[0]._id, type: 'BID', title: 'Demo bulk bid received', message: 'A fictional buyer placed a demo bid on the 2,000 KG onion aggregation.', link: '/farmer/produce', metadata: { aggregationId: onionAggregation._id } },
      { userId: traders[0]._id, type: 'PRODUCT', title: 'Demo matches available', message: 'Three fictional produce listings match your onion requirement.', link: '/buyer/requirements', metadata: { requirementId: buyerRequirements[0]._id } },
    ]);

    // 6. Create Agricultural Products
    // Flagship SIH Demo Product: Nashik Red Garwa Onions (1,000 KG)
    const onionProduct = await Product.create({
      farmerId: farmers[0]._id, // Ramesh Patil (Nashik)
      title: 'Nashik Red Garwa Onions (Export Grade A+)',
      category: 'Vegetables',
      variety: 'Garwa Winter Red Onion',
      description: 'Handpicked deep red, cured export-grade onions with tight skins and pungent flavor. Excellent storage life (up to 5 months). Cultivated in fertile Niphad belt.',
      images: [
        'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1508747703725-719777637510?w=800&auto=format&fit=crop&q=80',
      ],
      quantity: 1000,
      availableQuantity: 1000,
      unit: 'KG',
      expectedPrice: 48,
      minBidPrice: 40,
      currentHighestBid: 53,
      highestBidderId: traders[1]._id, // Vikram Mehta (Buyer B offered highest nominal ₹53)
      bidsCount: 3,
      qualityGrade: 'A+',
      organicCertified: false,
      harvestDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      location: {
        village: 'Pimpalgaon',
        taluka: 'Niphad',
        district: 'Nashik',
        state: 'Maharashtra',
        pincode: '422209',
      },
      sellingMethod: 'AUCTION',
      bidStartDate: new Date(Date.now() - 12 * 60 * 60 * 1000),
      bidEndDate: new Date(Date.now() + 36 * 60 * 60 * 1000), // Live active auction
      status: 'BIDDING',
      viewsCount: 210,
      featured: true,
    });

    // Bids for the SIH Demonstration Scenario:
    // Buyer A (Amit Agrawal / Pune) -> ₹50/kg
    // Buyer C (Rajesh Kothari / Lasalgaon) -> ₹51/kg
    // Buyer B (Vikram Mehta / Thane) -> ₹53/kg (Highest Nominal Bid)
    await Bid.create([
      {
        productId: onionProduct._id,
        traderId: traders[0]._id, // Amit Agrawal (Buyer A)
        bidAmount: 50,
        totalBidAmount: 50 * 1000,
        status: 'OUTBID',
        placedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      },
      {
        productId: onionProduct._id,
        traderId: traders[2]._id, // Rajesh Kothari (Buyer C - Recommended)
        bidAmount: 51,
        totalBidAmount: 51 * 1000,
        status: 'OUTBID',
        placedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
      {
        productId: onionProduct._id,
        traderId: traders[1]._id, // Vikram Mehta (Buyer B - Highest Nominal)
        bidAmount: 53,
        totalBidAmount: 53 * 1000,
        status: 'WINNING',
        placedAt: new Date(Date.now() - 30 * 60 * 1000),
      },
    ]);

    // Additional 9 realistic agricultural products across categories
    const otherProductsData = [
      {
        farmerId: farmers[0]._id,
        title: 'Nashik Red Garwa Onions (Export Quality)',
        category: 'Vegetables',
        variety: 'Garwa Winter Onion',
        description: 'Deep red, tight skinned cured onions with excellent pungency and 5-month storage life.',
        images: ['https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=800&auto=format&fit=crop&q=80'],
        quantity: 1500,
        unit: 'KG',
        expectedPrice: 32,
        minBidPrice: 24,
        currentHighestBid: 29,
        highestBidderId: traders[2]._id,
        bidsCount: 3,
        qualityGrade: 'A+',
        harvestDate: new Date(),
        location: { village: 'Lasalgaon', taluka: 'Niphad', district: 'Nashik', state: 'Maharashtra' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[1]._id,
        title: 'Sharbati Gold Wheat (Certified Organic)',
        category: 'Grains',
        variety: 'PBW 550 Sharbati',
        description: 'Golden, heavy grain organic wheat grown using farmyard compost without synthetic pesticides.',
        images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80'],
        quantity: 2500,
        unit: 'KG',
        expectedPrice: 42,
        minBidPrice: 34,
        currentHighestBid: 38,
        highestBidderId: traders[3]._id,
        bidsCount: 2,
        qualityGrade: 'A+',
        organicCertified: true,
        harvestDate: new Date(),
        location: { village: 'Samrala', taluka: 'Khanna', district: 'Ludhiana', state: 'Punjab' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[1]._id,
        title: '1121 Traditional Long Grain Basmati Rice',
        category: 'Grains',
        variety: 'Pusa Basmati 1121',
        description: 'Extra-long slender aromatic Basmati rice. Aged for 12 months for superior elongation after cooking.',
        images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80'],
        quantity: 1200,
        unit: 'KG',
        expectedPrice: 95,
        minBidPrice: 80,
        currentHighestBid: 88,
        highestBidderId: traders[3]._id,
        bidsCount: 5,
        qualityGrade: 'A+',
        harvestDate: new Date(),
        location: { village: 'Khanna Mandi', taluka: 'Khanna', district: 'Ludhiana', state: 'Punjab' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[2]._id,
        title: 'Mandya Natural Sugarcane (High Brix Sugar Content)',
        category: 'Agricultural Products',
        variety: 'Co 86032',
        description: 'Juicy, pest-free freshly cut canes with >21% brix sugar content directly from Kaveri river basin.',
        images: ['https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=800&auto=format&fit=crop&q=80'],
        quantity: 10,
        unit: 'TON',
        expectedPrice: 3400,
        minBidPrice: 2900,
        currentHighestBid: 3200,
        highestBidderId: traders[4]._id,
        bidsCount: 2,
        qualityGrade: 'A',
        harvestDate: new Date(),
        location: { village: 'Pandavapura', taluka: 'Srirangapatna', district: 'Mandya', state: 'Karnataka' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[3]._id,
        title: 'Long Staple Raw Cotton (Shankar-6 Bales)',
        category: 'Agricultural Products',
        variety: 'Gujarat Shankar 6',
        description: 'High micronaire, minimum trash contamination white fiber raw cotton ideal for spinning mills.',
        images: ['https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=800&auto=format&fit=crop&q=80'],
        quantity: 1800,
        unit: 'KG',
        expectedPrice: 78,
        minBidPrice: 65,
        currentHighestBid: 72,
        highestBidderId: traders[1]._id,
        bidsCount: 3,
        qualityGrade: 'A',
        harvestDate: new Date(),
        location: { village: 'Petlad', taluka: 'Anand', district: 'Anand', state: 'Gujarat' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[4]._id,
        title: 'Organic Yellow Soybean (High Oil Content)',
        category: 'Pulses',
        variety: 'JS 9560',
        description: 'Cleaned, graded high-protein soybeans suitable for organic tofu, soymilk, and cold press oil extraction.',
        images: ['https://images.unsplash.com/photo-1515942400420-2b98fed1f515?w=800&auto=format&fit=crop&q=80'],
        quantity: 3000,
        unit: 'KG',
        expectedPrice: 56,
        minBidPrice: 46,
        currentHighestBid: 51,
        highestBidderId: traders[0]._id,
        bidsCount: 4,
        qualityGrade: 'A+',
        organicCertified: true,
        harvestDate: new Date(),
        location: { village: 'Depalpur', taluka: 'Sanwer', district: 'Indore', state: 'Madhya Pradesh' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[0]._id,
        title: 'Green Shimla Capsicum / Bell Peppers',
        category: 'Vegetables',
        variety: 'Indra F1 Hybrid',
        description: 'Crisp, dark green box-shaped capsicums grown in climate controlled polyhouses.',
        images: ['https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&auto=format&fit=crop&q=80'],
        quantity: 600,
        unit: 'KG',
        expectedPrice: 48,
        minBidPrice: 35,
        currentHighestBid: 42,
        highestBidderId: traders[1]._id,
        bidsCount: 2,
        qualityGrade: 'A',
        harvestDate: new Date(),
        location: { village: 'Pimpalgaon', taluka: 'Niphad', district: 'Nashik', state: 'Maharashtra' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[4]._id,
        title: 'Mandsaur Premium Ooty Garlic',
        category: 'Spices',
        variety: 'Ek Pothiya Desi Garlic',
        description: 'Snow white large cloves with rich pungent essential oils and zero moisture curing.',
        images: ['https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=800&auto=format&fit=crop&q=80'],
        quantity: 800,
        unit: 'KG',
        expectedPrice: 160,
        minBidPrice: 125,
        currentHighestBid: 145,
        highestBidderId: traders[2]._id,
        bidsCount: 3,
        qualityGrade: 'A+',
        harvestDate: new Date(),
        location: { village: 'Sanwer', taluka: 'Sanwer', district: 'Indore', state: 'Madhya Pradesh' },
        status: 'LIVE',
      },
      {
        farmerId: farmers[2]._id,
        title: 'Tender Green Coconuts (Direct Farm Harvest)',
        category: 'Fruits',
        variety: 'Chowghat Green Dwarf',
        description: 'Sweet mineral-rich water coconuts (400ml+ water content per nut), freshly harvested upon order.',
        images: ['https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&auto=format&fit=crop&q=80'],
        quantity: 1200,
        unit: 'PIECES',
        expectedPrice: 38,
        minBidPrice: 28,
        currentHighestBid: 34,
        highestBidderId: traders[4]._id,
        bidsCount: 2,
        qualityGrade: 'A+',
        harvestDate: new Date(),
        location: { village: 'Pandavapura', taluka: 'Mandya', district: 'Mandya', state: 'Karnataka' },
        status: 'LIVE',
      },
    ];

    for (const prodData of otherProductsData) {
      const p = await Product.create({
        ...prodData,
        availableQuantity: prodData.quantity,
        bidStartDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
        bidEndDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
      });

      // Place a bid for each
      await Bid.create({
        productId: p._id,
        traderId: prodData.highestBidderId,
        bidAmount: prodData.currentHighestBid,
        totalBidAmount: prodData.currentHighestBid * prodData.quantity,
        status: 'WINNING',
        placedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      });
    }

    // 6. Create Completed Past Orders with Payments, Deliveries, and Reviews
    const completedProduct = await Product.create({
      farmerId: farmers[0]._id,
      title: 'Devgad Premium Hapus Alphonso Mangoes',
      category: 'Fruits',
      variety: 'GI Tagged Devgad Alphonso',
      description: 'Carbide-free naturally grass-ripened organic Alphonso mangoes with royal saffron aroma.',
      images: ['https://images.unsplash.com/photo-1553279768-865429fa0078?w=800&auto=format&fit=crop&q=80'],
      quantity: 50,
      availableQuantity: 0,
      unit: 'CRATE',
      expectedPrice: 1200,
      minBidPrice: 950,
      currentHighestBid: 1150,
      highestBidderId: traders[1]._id,
      bidsCount: 6,
      qualityGrade: 'A+',
      organicCertified: true,
      harvestDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      location: { village: 'Devgad', taluka: 'Devgad', district: 'Sindhudurg', state: 'Maharashtra' },
      status: 'COMPLETED',
      bidStartDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      bidEndDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    });

    const winningBid = await Bid.create({
      productId: completedProduct._id,
      traderId: traders[1]._id,
      bidAmount: 1150,
      totalBidAmount: 1150 * 50,
      status: 'ACCEPTED',
      placedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000),
    });

    const orderNumber = 'ORD-2026-88401';
    const order = await Order.create({
      orderNumber,
      productId: completedProduct._id,
      farmerId: farmers[0]._id,
      buyerId: traders[1]._id,
      bidId: winningBid._id,
      quantity: 50,
      unit: 'CRATE',
      unitPrice: 1150,
      totalAmount: 57500,
      platformFee: 860,
      finalAmount: 57500,
      deliveryMode: 'DELIVERY',
      deliveryAddress: {
        recipientName: traders[1].name,
        mobile: traders[1].mobile,
        addressLine: '102, Vashi APMC Commercial Complex',
        city: 'Navi Mumbai',
        district: 'Thane',
        state: 'Maharashtra',
        pincode: '400703',
      },
      paymentStatus: 'PAID',
      orderStatus: 'COMPLETED',
      orderDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      farmerRated: true,
      buyerRated: true,
    });

    const payment = await Payment.create({
      orderId: order._id,
      payerId: traders[1]._id,
      recipientId: farmers[0]._id,
      amount: 57500,
      paymentMethod: 'UPI',
      transactionId: 'TXN-9840294821',
      receiptNumber: 'REC-2026-90412',
      paymentDetails: { upiId: 'vikram.mehta@icici' },
      status: 'SUCCESS',
      paidAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    });

    const delivery = await Delivery.create({
      orderId: order._id,
      deliveryType: 'DOORSTEP_DELIVERY',
      trackingNumber: 'TRK-MH-994012',
      carrierName: 'KrushiSetu Direct Cold Logistics',
      vehicleNumber: 'MH-04-ER-4490',
      driverName: 'Santosh Jadhav',
      driverContact: '9821098765',
      status: 'DELIVERED',
      deliveryOtp: '4589',
      otpVerified: true,
      timeline: [
        { status: 'ORDER_PLACED', timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), note: 'Produce locked in Escrow' },
        { status: 'PAID', timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), note: 'Payment verified successfully' },
        { status: 'DISPATCHED', timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), location: 'Devgad Packhouse', note: 'Cold-chain vehicle dispatched' },
        { status: 'DELIVERED', timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), location: 'Navi Mumbai APMC', note: 'Handed over with OTP verification' },
      ],
      deliveredAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    });

    // 7. Mutual Reviews
    await Review.create([
      {
        orderId: order._id,
        reviewerId: traders[1]._id,
        revieweeId: farmers[0]._id,
        productId: completedProduct._id,
        rating: 5,
        comment: 'Outstanding quality Alphonso mangoes! Zero blemishes, authentic aroma, securely packed in individual foam nets. Ramesh Patil is a top tier farmer partner.',
        aspects: { productQuality: 5, communication: 5, deliveryPunctuality: 5, paymentPromptness: 5 },
      },
      {
        orderId: order._id,
        reviewerId: farmers[0]._id,
        revieweeId: traders[1]._id,
        productId: completedProduct._id,
        rating: 5,
        comment: 'Prompt payment within 15 minutes of bid acceptance. Smooth logistics pickup. Highly recommended trader!',
        aspects: { productQuality: 5, communication: 5, deliveryPunctuality: 5, paymentPromptness: 5 },
      },
    ]);

    // 8. Sample Complaint
    await Complaint.create({
      ticketNumber: 'CMP-2026-10492',
      userId: traders[3]._id,
      category: 'Delivery Issue',
      subject: 'Delay in logistics transit due to highway roadwork',
      description: 'Vehicle encountered 4 hour traffic roadblock on NH-44 near Ludhiana. Produce arrived safe after resolution.',
      status: 'RESOLVED',
      adminNotes: 'Contacted logistics carrier. Direct route coordinated with driver.',
      resolutionSummary: 'Transit delay addressed and produce successfully delivered with zero loss.',
      resolvedBy: admin._id,
      resolvedAt: new Date(),
    });

    // 9. Sample Notifications
    await Notification.create([
      {
        userId: farmers[0]._id,
        type: 'BID',
        title: 'New High Bid: ₹53/kg on Nashik Red Onion',
        message: 'Vikram Mehta placed a competitive bid of ₹53/kg on your 1,000 KG Onion lot.',
        link: `/farmer/products/${onionProduct._id}/bids`,
      },
      {
        userId: traders[1]._id,
        type: 'BID',
        title: 'You are currently the Winning Bidder!',
        message: 'Your bid of ₹53/kg is currently the highest bid on Nashik Red Garwa Onions.',
        link: `/marketplace/${onionProduct._id}`,
      },
      {
        userId: admin._id,
        type: 'SYSTEM',
        title: 'KrushiSetu Platform Audit Check',
        message: 'All 10 agricultural auctions running with zero concurrency anomalies.',
        link: '/admin/auctions',
      },
    ]);

    // 10. Audit Logs
    await AuditLog.create([
      {
        userId: admin._id,
        userRole: 'ADMIN',
        action: 'SYSTEM_INITIALIZATION',
        entityType: 'System',
        details: { message: 'Database seeded with production SIH demo datasets' },
        timestamp: new Date(),
      },
      {
        userId: farmers[0]._id,
        userRole: 'FARMER',
        action: 'PRODUCT_CREATED',
        entityType: 'Product',
        entityId: onionProduct._id,
        details: { title: onionProduct.title, quantity: onionProduct.quantity },
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
      },
      {
        userId: traders[1]._id,
        userRole: 'TRADER',
        action: 'BID_SUBMITTED',
        entityType: 'Bid',
        details: { bidAmount: 53, productTitle: onionProduct.title },
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
      },
    ]);

    // 11. Cold Storages & Agri-Logistics Infrastructure
    await ColdStorage.create([
      {
        name: 'Sahyadri Agro Mega Cold Chain & Packhouse',
        operatorName: 'Sahyadri Farmers Producer Co.',
        contactPhone: '+91 9822100200',
        location: {
          address: 'Gat No. 314, Mumbai-Agra Highway, Mohadi',
          village: 'Mohadi',
          taluka: 'Dindori',
          district: 'Nashik',
          state: 'Maharashtra',
          pincode: '422207',
          coordinates: { lat: 20.1245, lng: 73.8761 },
        },
        totalCapacityMT: 5000,
        availableCapacityMT: 1850,
        dailyRatePerQuintal: 4.5,
        temperatureRange: { minTempCelsius: 0, maxTempCelsius: 12 },
        humidityControl: true,
        powerBackup: true,
        solarPowered: true,
        suitableCrops: ['Grapes', 'Tomato', 'Pomegranate', 'Onion', 'Capsicum'],
        rating: 4.9,
        verifiedByGovt: true,
        image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80',
        features: ['Controlled Atmosphere (CA)', 'Pre-cooling Chambers', 'Sorting & Grading Line', '24x7 CCTV & Insurance'],
      },
      {
        name: 'Mahavest APMC Cold Storage Facility',
        operatorName: 'Maharashtra State Agri Marketing Board',
        contactPhone: '+91 9833445566',
        location: {
          address: 'Plot 42, Sector 19, APMC Market 2, Vashi',
          village: 'Vashi',
          taluka: 'Turbhe',
          district: 'Thane',
          state: 'Maharashtra',
          pincode: '400703',
          coordinates: { lat: 19.076, lng: 73.007 },
        },
        totalCapacityMT: 8000,
        availableCapacityMT: 3200,
        dailyRatePerQuintal: 5.0,
        temperatureRange: { minTempCelsius: -2, maxTempCelsius: 14 },
        humidityControl: true,
        powerBackup: true,
        solarPowered: false,
        suitableCrops: ['Apple', 'Potato', 'Onion', 'Mango', 'Oranges'],
        rating: 4.8,
        verifiedByGovt: true,
        image: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=600&auto=format&fit=crop&q=80',
        features: ['Direct Terminal Market Access', 'Reefer Truck Docking', 'Govt Subsidized Rates'],
      },
      {
        name: 'Punjab Agro Cold Hub & Silos',
        operatorName: 'Punjab Agro Industries Corp',
        contactPhone: '+91 9811556677',
        location: {
          address: 'GT Road Near Grain Market, Khanna',
          village: 'Khanna',
          taluka: 'Khanna',
          district: 'Ludhiana',
          state: 'Punjab',
          pincode: '141401',
          coordinates: { lat: 30.7046, lng: 76.2166 },
        },
        totalCapacityMT: 12000,
        availableCapacityMT: 4500,
        dailyRatePerQuintal: 3.8,
        temperatureRange: { minTempCelsius: 2, maxTempCelsius: 18 },
        humidityControl: true,
        powerBackup: true,
        solarPowered: true,
        suitableCrops: ['Potato', 'Carrot', 'Wheat', 'Rice'],
        rating: 4.85,
        verifiedByGovt: true,
        image: 'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=600&auto=format&fit=crop&q=80',
        features: ['Automated Temperature Monitoring', 'Fumigation Chamber', 'Rail Siding Connectivity'],
      },
      {
        name: 'Kolar Integrated Cold Chain & Packhouse',
        operatorName: 'Karnataka Horticulture Federation',
        contactPhone: '+91 9844778899',
        location: {
          address: 'Bangalore-Tirupati Road, Kolar APMC Yard',
          village: 'Kolar',
          taluka: 'Kolar',
          district: 'Kolar',
          state: 'Karnataka',
          pincode: '563101',
          coordinates: { lat: 13.1367, lng: 78.1292 },
        },
        totalCapacityMT: 3500,
        availableCapacityMT: 1200,
        dailyRatePerQuintal: 4.2,
        temperatureRange: { minTempCelsius: 4, maxTempCelsius: 16 },
        humidityControl: true,
        powerBackup: true,
        solarPowered: false,
        suitableCrops: ['Tomato', 'Capsicum', 'Mango', 'Flowers'],
        rating: 4.75,
        verifiedByGovt: true,
        image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=600&auto=format&fit=crop&q=80',
        features: ['Ripening Chambers', 'Ethylene Absorbers', 'Zero Perishability Guarantee'],
      },
    ]);

    console.log('✅ KrushiSetu Seed Data Successfully Created!');
    console.log('====================================================');
    console.log('🔑 DEMO LOGIN CREDENTIALS:');
    console.log('Admin:   Mobile: 9999999999 | Password: admin123');
    console.log('Farmer:  Mobile: 9822011111 | Password: krushi123 (Ramesh Patil - Nashik)');
    console.log('Trader:  Mobile: 9833011111 | Password: krushi123 (Amit Agrawal - Pune)');
    console.log('Trader:  Mobile: 9833022222 | Password: krushi123 (Vikram Mehta - Mumbai)');
    console.log('Trader:  Mobile: 9833033333 | Password: krushi123 (Rajesh Kothari - Nashik)');
    console.log('Customer: Mobile: 9844011111 | Password: krushi123 (Priya Deshmukh)');
    console.log('====================================================');
  } catch (error) {
    console.error('❌ Seed database failed:', error);
  } finally {
    await disconnectDB();
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
