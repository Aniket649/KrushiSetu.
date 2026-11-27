const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Server } = require('socket.io');

const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { setSocketIOInstance } = require('./services/notificationService');
const { initBiddingSocket } = require('./sockets/biddingSocket');

// Route imports
const authRoutes = require('./routes/authRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const traderRoutes = require('./routes/traderRoutes');
const buyerRoutes = require('./routes/buyerRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const advisoryRoutes = require('./routes/advisoryRoutes');
const logisticsRoutes = require('./routes/logisticsRoutes');
const customerRoutes = require('./routes/customerRoutes');
const farmRoutes = require('./routes/farmRoutes');
const produceRoutes = require('./routes/produceRoutes');
const buyerRequirementRoutes = require('./routes/buyerRequirementRoutes');
const aggregationRoutes = require('./routes/aggregationRoutes');
const voiceRoutes = require('./routes/voiceRoutes');
const produceAdminRoutes = require('./routes/produceAdminRoutes');
const matchRoutes = require('./routes/matchRoutes');
const assistantRoutes = require('./routes/assistantRoutes');

const rateLimit = require('express-rate-limit');

const app = express();
const server = http.createServer(app);

// Allowed origins for CORS (supports local development, Render, and Vercel production/preview domains)
const normalizeUrl = (url) => (url ? url.trim().replace(/\/$/, '') : '');

const configuredOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((s) => s.trim()) : []),
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map((s) => s.trim()) : []),
]
  .filter(Boolean)
  .map(normalizeUrl);

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const cleanOrigin = normalizeUrl(origin);
  if (configuredOrigins.includes(cleanOrigin)) return true;
  if (cleanOrigin.endsWith('.vercel.app')) return true;
  return false;
};

const corsOptions = {
  origin: function (origin, callback) {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy: Not allowed by Access-Control-Allow-Origin'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
};

// Initialize Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Socket.IO CORS: Origin not allowed'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Pass Socket.IO instance to notification service and sockets
setSocketIOInstance(io);
initBiddingSocket(io);

// Security & Utility Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(corsOptions));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 600, // Limit each IP to 600 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes.' },
});
app.use('/api/', globalLimiter);

// Stricter Rate Limiting on Auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50, // 50 attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login/registration attempts, please try again later.' },
});
app.use('/api/auth/', authLimiter);

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Health check endpoint (Available at both /api/health and /health)
const healthHandler = (req, res) => {
  const mongoose = require('mongoose');
  const isConnected = mongoose.connection.readyState === 1;
  const dbState = isConnected ? 'connected' : mongoose.connection.readyState === 2 ? 'connecting' : 'disconnected';
  
  const statusCode = isConnected ? 200 : 503;
  res.status(statusCode).json({
    status: isConnected ? 'ok' : 'degraded',
    service: 'KrushiSetu API',
    database: dbState,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date(),
    uptime: Math.round(process.uptime()),
  });
};

app.get('/api/health', healthHandler);
app.get('/health', healthHandler);

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/traders', traderRoutes);
app.use('/api/buyers', buyerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/produce', produceAdminRoutes);
app.use('/api/advisory', advisoryRoutes);
app.use('/api/logistics', logisticsRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/produce', produceRoutes);
app.use('/api/buyer-requirements', buyerRequirementRoutes);
app.use('/api/aggregations', aggregationRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/assistant', assistantRoutes);

// Catch-all 404 for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl} - Route not found.`,
  });
});

// Central Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const validateProductionEnvironment = () => {
  if (process.env.NODE_ENV !== 'production') return;

  const requiredVariables = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];
  const missingVariables = requiredVariables.filter((name) => !process.env[name]);

  if (missingVariables.length > 0) {
    throw new Error(`Missing required production environment variables: ${missingVariables.join(', ')}`);
  }

  if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }

  const hasCloudinary =
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET;
  const hasS3 = process.env.AWS_S3_BUCKET && process.env.AWS_ACCESS_KEY_ID;

  if (hasCloudinary) {
    console.log('☁️ [Storage Provider] Cloudinary CDN storage configured for production uploads.');
  } else if (hasS3) {
    console.log('☁️ [Storage Provider] AWS S3 bucket configured for production uploads.');
  } else {
    console.warn(
      '⚠️ [Storage Warning] Neither Cloudinary nor S3 credentials detected in production environment. Uploads will use local container storage until Cloudinary is configured.'
    );
  }
};

const startServer = async () => {
  validateProductionEnvironment();
  await connectDB();
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 KrushiSetu Server running on port ${PORT} [Mode: ${process.env.NODE_ENV || 'development'}]`);
    console.log(`🌾 Agricultural Marketplace API: http://localhost:${PORT}/api/health`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = { app, server, io };
