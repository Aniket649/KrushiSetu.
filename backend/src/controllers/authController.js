const User = require('../models/User');
const crypto = require('crypto');
const FarmerProfile = require('../models/FarmerProfile');
const TraderProfile = require('../models/TraderProfile');
const CustomerProfile = require('../models/CustomerProfile');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { logAudit } = require('../middleware/auditLogger');
const { sendNotification } = require('../services/notificationService');

const isDemoOtpEnabled = () => process.env.NODE_ENV !== 'production' && process.env.ENABLE_DEMO_OTP !== 'false';
const generateOtp = () => (isDemoOtpEnabled() ? '123456' : crypto.randomInt(100000, 1000000).toString());

/**
 * Register a new user (Farmer, Trader, Customer, Admin)
 */
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      mobile,
      password,
      role = 'FARMER',
      preferredLanguage = 'en',
      // Farmer specific fields
      village,
      taluka,
      district,
      state,
      pincode,
      landAreaAcres,
      primaryCrops,
      // Trader specific fields
      businessName,
      businessType,
      businessAddress,
      city,
      gstNumber,
      panNumber,
      mandiLicenseNumber,
    } = req.body;

    // Public users cannot register as ADMIN directly
    if (role === 'ADMIN') {
      return next(new ApiError(403, 'Public registration as Administrator is not permitted. Admin accounts must be provisioned securely.'));
    }

    const allowedRoles = ['FARMER', 'TRADER', 'BUYER', 'CUSTOMER'];
    const assignedRole = allowedRoles.includes(role) ? (role === 'BUYER' ? 'BUYER' : role) : 'FARMER';

    // Check if mobile or email already exists
    const conditions = [{ mobile }];
    if (email) {
      conditions.push({ email: email.toLowerCase() });
    }
    const existingUser = await User.findOne({ $or: conditions });
    if (existingUser) {
      if (existingUser.mobile === mobile) {
        return next(new ApiError(400, 'A user with this mobile number already exists.'));
      }
      return next(new ApiError(400, 'A user with this email address already exists.'));
    }

    // Keep predictable OTPs limited to local demos; production requires a delivery provider.
    const otpCode = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = await User.create({
      name,
      email,
      mobile,
      password,
      role: assignedRole,
      preferredLanguage,
      isVerified: isDemoOtpEnabled(),
      isActive: true,
      trustScore: assignedRole === 'TRADER' || assignedRole === 'BUYER' ? 88 : 92,
      otpCode,
      otpExpires,
    });

    // Create role-specific profile
    if (assignedRole === 'FARMER') {
      await FarmerProfile.create({
        userId: user._id,
        village: village || 'Shrirampur',
        taluka: taluka || 'Rahata',
        district: district || 'Ahmednagar',
        state: state || 'Maharashtra',
        pincode: pincode || '413709',
        landAreaAcres: landAreaAcres || 3,
        primaryCrops: primaryCrops || ['Tomato', 'Onion', 'Wheat'],
      });
    } else if (assignedRole === 'TRADER' || assignedRole === 'BUYER') {
      await TraderProfile.create({
        userId: user._id,
        businessName: businessName || `${name} Agri Enterprises`,
        businessType: businessType || 'Wholesaler',
        businessAddress: businessAddress || 'APMC Market Yard',
        city: city || district || 'Pune',
        district: district || 'Pune',
        state: state || 'Maharashtra',
        pincode: pincode || '411037',
        gstNumber: gstNumber || '27AABCU9603R1ZM',
        panNumber: panNumber || 'AABCU9603R',
        mandiLicenseNumber: mandiLicenseNumber || 'MND-MH-2024-889',
      });
    } else if (assignedRole === 'CUSTOMER') {
      await CustomerProfile.create({
        userId: user._id,
        savedAddresses: [
          {
            street: businessAddress || 'Flat 402, Green Acres',
            city: city || 'Pune',
            district: district || 'Pune',
            state: state || 'Maharashtra',
            pincode: pincode || '411038',
            isDefault: true,
          },
        ],
      });
    }

    // Generate JWT token
    const token = isDemoOtpEnabled() ? user.generateAuthToken() : null;

    // Log audit
    await logAudit({
      userId: user._id,
      userRole: user.role,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      details: { mobile: user.mobile, role: user.role },
    });

    // Send welcome notification
    sendNotification({
      userId: user._id,
      type: 'SYSTEM',
      title: 'Welcome to KrushiSetu!',
      message: `Namaste ${user.name}, your account has been successfully created. Explore direct agricultural trading.`,
      link: user.role === 'FARMER' ? '/farmer/dashboard' : '/trader/dashboard',
    });

    res.status(201).json(
      new ApiResponse(
        201,
        {
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            isVerified: user.isVerified,
            preferredLanguage: user.preferredLanguage,
            trustScore: user.trustScore,
          },
          otpSent: true,
          ...(isDemoOtpEnabled() ? { demoOtp: otpCode } : {}),
        },
        'Account registered successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Send / Resend OTP
 */
const sendOtp = async (req, res, next) => {
  try {
    const { mobile } = req.body;
    if (!mobile) return next(new ApiError(400, 'Mobile number is required.'));

    const user = await User.findOne({ mobile });
    if (!user) return next(new ApiError(404, 'No account found with this mobile number.'));

    const otpCode = generateOtp();
    user.otpCode = otpCode;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    res.status(200).json(
      new ApiResponse(
        200,
        isDemoOtpEnabled() ? { demoOtp: otpCode } : {},
        isDemoOtpEnabled()
          ? `OTP sent successfully to +91 ${mobile}. (Demo OTP: ${otpCode})`
          : 'OTP sent successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Verify OTP
 */
const verifyOtp = async (req, res, next) => {
  try {
    const { mobile, otp } = req.body;
    if (!mobile || !otp) return next(new ApiError(400, 'Mobile and OTP are required.'));

    const user = await User.findOne({ mobile }).select('+otpCode +otpExpires');
    if (!user) return next(new ApiError(404, 'User not found.'));

    if (!user.otpExpires || user.otpExpires < new Date() || user.otpCode !== otp) {
      return next(new ApiError(400, 'Invalid OTP entered. Please try again.'));
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save({ validateBeforeSave: false });

    const token = user.generateAuthToken();

    res.status(200).json(
      new ApiResponse(
        200,
        {
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            isVerified: user.isVerified,
            preferredLanguage: user.preferredLanguage,
            trustScore: user.trustScore,
          },
        },
        'OTP verified successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Login with mobile and password
 */
const login = async (req, res, next) => {
  try {
    const identifier = req.body.mobileOrEmail || req.body.mobile || req.body.email;
    const { password } = req.body;

    if (!identifier || !password) {
      return next(new ApiError(400, 'Please provide mobile number or email and password.'));
    }

    // Find user by mobile or email
    const query = identifier.includes('@')
      ? { email: identifier.toLowerCase() }
      : { mobile: identifier };

    const user = await User.findOne(query).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid credentials.'));
    }

    if (!user.isActive) {
      return next(new ApiError(403, 'Account has been deactivated. Please contact administrator.'));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid credentials.'));
    }

    // Fetch profile
    let profile = null;
    if (user.role === 'FARMER') {
      profile = await FarmerProfile.findOne({ userId: user._id });
    } else if (user.role === 'TRADER' || user.role === 'BUYER') {
      profile = await TraderProfile.findOne({ userId: user._id });
    } else if (user.role === 'CUSTOMER') {
      profile = await CustomerProfile.findOne({ userId: user._id });
    }

    const token = user.generateAuthToken();

    await logAudit({
      userId: user._id,
      userRole: user.role,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id,
      details: { mobile: user.mobile },
    });

    res.status(200).json(
      new ApiResponse(
        200,
        {
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            avatar: user.avatar,
            isVerified: user.isVerified,
            preferredLanguage: user.preferredLanguage,
            trustScore: user.trustScore,
          },
          profile,
        },
        'Logged in successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get current authenticated user details + profile
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let profile = null;

    if (user.role === 'FARMER') {
      profile = await FarmerProfile.findOne({ userId: user._id });
    } else if (user.role === 'TRADER' || user.role === 'BUYER') {
      profile = await TraderProfile.findOne({ userId: user._id });
    } else if (user.role === 'CUSTOMER') {
      profile = await CustomerProfile.findOne({ userId: user._id });
    }

    res.status(200).json(
      new ApiResponse(
        200,
        {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            avatar: user.avatar,
            isVerified: user.isVerified,
            preferredLanguage: user.preferredLanguage,
            trustScore: user.trustScore,
          },
          profile,
        },
        'User profile retrieved.'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update user & profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, email, preferredLanguage, avatar, ...profileData } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (email) user.email = email;
    if (preferredLanguage) user.preferredLanguage = preferredLanguage;
    if (avatar) user.avatar = avatar;
    await user.save();

    let profile = null;
    if (user.role === 'FARMER') {
      profile = await FarmerProfile.findOneAndUpdate(
        { userId: user._id },
        { $set: profileData },
        { new: true, upsert: true }
      );
    } else if (user.role === 'TRADER' || user.role === 'BUYER') {
      profile = await TraderProfile.findOneAndUpdate(
        { userId: user._id },
        { $set: profileData },
        { new: true, upsert: true }
      );
    } else if (user.role === 'CUSTOMER') {
      profile = await CustomerProfile.findOneAndUpdate(
        { userId: user._id },
        { $set: profileData },
        { new: true, upsert: true }
      );
    }

    res.status(200).json(
      new ApiResponse(
        200,
        {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            avatar: user.avatar,
            isVerified: user.isVerified,
            preferredLanguage: user.preferredLanguage,
            trustScore: user.trustScore,
          },
          profile,
        },
        'Profile updated successfully.'
      )
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  sendOtp,
  verifyOtp,
  login,
  getMe,
  updateProfile,
};
