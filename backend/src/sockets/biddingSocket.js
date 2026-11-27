const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Bid = require('../models/Bid');
const { logAudit } = require('../middleware/auditLogger');
const { analyzeBidActivity } = require('../services/fraudDetectionService');
const { sendNotification } = require('../services/notificationService');

const initBiddingSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next();

    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (error) {
      next(new Error('Invalid authentication token.'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`⚡ Client connected to Socket.IO: ${socket.id}`);

    // Join specific user room for direct notifications
    socket.on('joinUser', async (userId) => {
      if (!userId || !socket.user || socket.user.id !== userId) return;
      const user = await User.findById(userId).select('_id isActive');
      if (user?.isActive) {
        socket.join(`user_${userId}`);
        // console.log(`User ${userId} joined direct notification room.`);
      }
    });

    // Join role channel (e.g. role_ADMIN, role_FARMER)
    socket.on('joinRole', async (role) => {
      if (!role || !socket.user || socket.user.role !== role) return;
      const user = await User.findById(socket.user.id).select('_id isActive role');
      if (user?.isActive && user.role === role) {
        socket.join(`role_${role}`);
      }
    });

    // Join live auction room for a specific product
    socket.on('joinAuction', (productId) => {
      if (productId) {
        socket.join(`auction_${productId}`);
        // console.log(`Socket ${socket.id} joined auction_${productId}`);
      }
    });

    // Leave live auction room
    socket.on('leaveAuction', (productId) => {
      if (productId) {
        socket.leave(`auction_${productId}`);
      }
    });

    // Real-Time Place Bid Handler
    socket.on('placeBid', async (data, callback) => {
      const responseCallback = typeof callback === 'function' ? callback : () => {};

      try {
        const { token, productId, bidAmount } = data;

        if (!token) {
          return responseCallback({ success: false, message: 'Authentication required to place bid.' });
        }

        // 1. Authenticate user
        let decoded;
        try {
          decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
          return responseCallback({ success: false, message: 'Invalid or expired authentication session.' });
        }

        const trader = await User.findById(decoded.id);
        if (!trader || (trader.role !== 'TRADER' && trader.role !== 'BUYER')) {
          return responseCallback({
            success: false,
            message: 'Only registered and verified Buyers/Traders can place auction bids.',
          });
        }

        if (!trader.isActive) {
          return responseCallback({
            success: false,
            message: 'Your account is deactivated. Cannot place bids.',
          });
        }

        // 2. Fetch product
        const product = await Product.findById(productId).populate('farmerId');
        if (!product) {
          return responseCallback({ success: false, message: 'Product listing not found.' });
        }

        // 3. Verify auction is live
        const now = new Date();
        const isApproved = ['APPROVED', 'LIVE', 'BIDDING'].includes(product.status);
        const isBeforeDeadline = now <= new Date(product.bidEndDate);

        if (!isApproved || !isBeforeDeadline) {
          return responseCallback({
            success: false,
            message: 'Bidding is currently closed or expired for this agricultural produce.',
          });
        }

        // 4. Verify bid >= minimum bid price
        const numericBid = Number(bidAmount);
        if (isNaN(numericBid) || numericBid <= 0) {
          return responseCallback({ success: false, message: 'Invalid bid amount entered.' });
        }

        if (numericBid < product.minBidPrice) {
          return responseCallback({
            success: false,
            message: `Bid must be at least the reserve price of ₹${product.minBidPrice}/${product.unit}.`,
          });
        }

        // 5. Concurrency check: Verify strictly higher than current highest bid
        const currentHighest = product.currentHighestBid || 0;
        if (numericBid <= currentHighest) {
          return responseCallback({
            success: false,
            message: `Bid must be higher than current highest bid of ₹${currentHighest}/${product.unit}.`,
          });
        }

        // 6. Run Fraud & Shill Bidding Detection
        const fraudAnalysis = await analyzeBidActivity({
          product,
          trader,
          bidAmount: numericBid,
          ipAddress: socket.handshake.address,
        });

        if (fraudAnalysis.severity === 'CRITICAL') {
          return responseCallback({
            success: false,
            message: fraudAnalysis.flags[0] || 'Bid rejected by automated integrity check.',
          });
        }

        // 7. Atomic update in Database with Concurrency Guard
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            status: { $in: ['APPROVED', 'LIVE', 'BIDDING'] },
            bidEndDate: { $gte: now },
            currentHighestBid: { $lt: numericBid },
          },
          {
            $set: {
              currentHighestBid: numericBid,
              highestBidderId: trader._id,
              status: 'BIDDING',
            },
            $inc: { bidsCount: 1 },
          },
          { new: true }
        ).populate('farmerId');

        if (!updatedProduct) {
          return responseCallback({
            success: false,
            message: 'Bid rejected: Another buyer just placed a higher or equal bid, or auction has ended.',
          });
        }

        const previousHighestBidderId = product.highestBidderId;
        const totalBidAmount = Math.round(numericBid * product.quantity);

        // Mark previous bids for this product as OUTBID
        await Bid.updateMany(
          { productId: product._id, status: 'WINNING' },
          { $set: { status: 'OUTBID' } }
        );

        // Create new winning bid record
        const newBid = await Bid.create({
          productId: product._id,
          traderId: trader._id,
          bidAmount: numericBid,
          totalBidAmount,
          status: 'WINNING',
          placedAt: new Date(),
          ipAddress: socket.handshake.address || '127.0.0.1',
        });

        const populatedBid = await Bid.findById(newBid._id).populate(
          'traderId',
          'name avatar trustScore'
        );

        // 8. Broadcast updated bid to all active participants in room & admin channel
        io.to(`auction_${productId}`).emit('newBid', {
          productId: product._id,
          bid: populatedBid,
          currentHighestBid: numericBid,
          bidsCount: product.bidsCount,
          highestBidder: {
            id: trader._id,
            name: trader.name,
            trustScore: trader.trustScore,
          },
        });

        io.to('role_ADMIN').emit('adminNewBid', {
          productId: product._id,
          productTitle: product.title,
          bid: populatedBid,
          currentHighestBid: numericBid,
          bidsCount: product.bidsCount,
          traderName: trader.name,
        });

        // 9. Alert previous bidder that they were outbid
        if (previousHighestBidderId && previousHighestBidderId.toString() !== trader._id.toString()) {
          sendNotification({
            userId: previousHighestBidderId,
            type: 'BID',
            title: 'You Have Been Outbid!',
            message: `A higher bid of ₹${numericBid}/${product.unit} was placed on ${product.title}. Tap to raise your bid!`,
            link: `/marketplace/${product._id}`,
          });

          io.to(`user_${previousHighestBidderId}`).emit('bidOutbid', {
            productId: product._id,
            newHighestBid: numericBid,
            productTitle: product.title,
          });
        }

        // 10. Notify Farmer of new competitive bid
        sendNotification({
          userId: product.farmerId._id,
          type: 'BID',
          title: `New Bid on ${product.title}`,
          message: `${trader.name} placed a bid of ₹${numericBid}/${product.unit} (Total: ₹${totalBidAmount.toLocaleString('en-IN')}).`,
          link: `/farmer/products/${product._id}/bids`,
        });

        // 11. Record audit log
        await logAudit({
          userId: trader._id,
          userRole: 'TRADER',
          action: 'BID_SUBMITTED',
          entityType: 'Bid',
          entityId: newBid._id,
          details: {
            productId: product._id,
            productTitle: product.title,
            bidAmount: numericBid,
            totalBidAmount,
            farmerId: product.farmerId._id,
          },
          ipAddress: socket.handshake.address,
        });

        return responseCallback({
          success: true,
          message: 'Bid successfully placed and confirmed!',
          bid: populatedBid,
        });
      } catch (err) {
        console.error('Socket bid placement error:', err);
        return responseCallback({
          success: false,
          message: err.message || 'Internal server error while processing bid.',
        });
      }
    });

    socket.on('disconnect', () => {
      // Client disconnected
    });
  });
};

module.exports = { initBiddingSocket };
