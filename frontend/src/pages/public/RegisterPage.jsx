import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sprout, Building, ShoppingCart, User, Phone, Lock, Mail, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';

const RegisterPage = () => {
  const { register, verifyOtp, loading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('FARMER');
  const [step, setStep] = useState(1); // 1: Info, 2: OTP
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    preferredLanguage: 'en',
    // Farmer fields
    village: 'Pimpalgaon',
    taluka: 'Niphad',
    district: 'Nashik',
    state: 'Maharashtra',
    landAreaAcres: '5',
    primaryCrops: 'Tomato, Onion, Wheat',
    // Trader fields
    businessName: '',
    businessType: 'Wholesaler',
    businessAddress: 'APMC Market Yard',
    city: 'Pune',
    gstNumber: '27AABCU9603R1ZM',
    mandiLicenseNumber: 'MND-MH-2026-889',
    // Customer fields
    deliveryAddress: 'Flat 402, Green Acres',
    customerCity: 'Pune',
    customerDistrict: 'Pune',
    customerState: 'Maharashtra',
    pincode: '411038',
  });

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitInfo = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      name: formData.name,
      mobile: formData.mobile,
      email: formData.email,
      password: formData.password,
      role,
      preferredLanguage: formData.preferredLanguage,
    };

    if (role === 'FARMER') {
      payload.village = formData.village;
      payload.taluka = formData.taluka;
      payload.district = formData.district;
      payload.state = formData.state;
      payload.landAreaAcres = Number(formData.landAreaAcres) || 3;
      payload.primaryCrops = formData.primaryCrops.split(',').map((c) => c.trim()).filter(Boolean);
    } else if (role === 'TRADER' || role === 'BUYER') {
      payload.businessName = formData.businessName || `${formData.name} Trading Co.`;
      payload.businessType = formData.businessType;
      payload.buyerCategory = formData.businessType;
      payload.businessAddress = formData.businessAddress;
      payload.city = formData.city;
      payload.district = formData.district || 'Pune';
      payload.state = formData.state || 'Maharashtra';
      payload.gstNumber = formData.gstNumber;
      payload.mandiLicenseNumber = formData.mandiLicenseNumber;
    } else if (role === 'CUSTOMER') {
      payload.businessAddress = formData.deliveryAddress;
      payload.city = formData.customerCity;
      payload.district = formData.customerDistrict;
      payload.state = formData.customerState;
      payload.pincode = formData.pincode;
    }

    const res = await register(payload);
    if (res.success) {
      setStep(2);
    } else {
      setError(res.message || 'Registration failed.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    const res = await verifyOtp(formData.mobile, otp);
    if (res.success) {
      // Direct user to Login page so they complete authentication with credentials
      navigate('/login', {
        state: {
          registered: true,
          mobile: formData.mobile,
          message: `Namaste ${formData.name || 'User'}, your ${role.toLowerCase()} account has been registered and verified! Please sign in with your password to continue.`,
        },
      });
    } else {
      setError(res.message || 'Invalid OTP.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 py-12">
      <div className="max-w-lg w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-600/30">
            <Sprout className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Create KrushiSetu Account</h2>
          <p className="text-xs text-slate-500">
            Direct agricultural marketplace registration with multi-role support.
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSubmitInfo} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Role Switcher */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Select Your Registration Role</label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setRole('FARMER')}
                  className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                    role === 'FARMER'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Sprout className="w-5 h-5 text-emerald-600" />
                  <span className="text-[11px] sm:text-xs">Farmer (शेतकरी)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('BUYER')}
                  className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                    role === 'BUYER' || role === 'TRADER'
                      ? 'bg-amber-50 border-amber-500 text-amber-900 ring-2 ring-amber-500/20 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Building className="w-5 h-5 text-amber-600" />
                  <span className="text-[11px] sm:text-xs">Buyer (खरेदीदार / Trader)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('CUSTOMER')}
                  className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                    role === 'CUSTOMER'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ShoppingCart className="w-5 h-5 text-emerald-600" />
                  <span className="text-[11px] sm:text-xs">Customer (ग्राहक)</span>
                </button>
              </div>
            </div>

            {/* Basic Info */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Patil"
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="10-digit mobile"
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="user@example.com"
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* Role Specific Fields */}
              {role === 'FARMER' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Village / Taluka</label>
                      <input
                        type="text"
                        name="village"
                        value={formData.village}
                        onChange={handleChange}
                        placeholder="e.g. Pimpalgaon"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                      <input
                        type="text"
                        name="district"
                        value={formData.district}
                        onChange={handleChange}
                        placeholder="e.g. Nashik"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        placeholder="e.g. Maharashtra"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Land Area (Acres)</label>
                      <input
                        type="number"
                        name="landAreaAcres"
                        value={formData.landAreaAcres}
                        onChange={handleChange}
                        placeholder="e.g. 5"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {role === 'TRADER' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Business Name</label>
                    <input
                      type="text"
                      required
                      name="businessName"
                      value={formData.businessName}
                      onChange={handleChange}
                      placeholder="e.g. Agrawal Agro Trading Co."
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Business Type</label>
                      <select
                        name="businessType"
                        value={formData.businessType}
                        onChange={handleChange}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                      >
                        <option>Wholesaler</option>
                        <option>Exporter</option>
                        <option>Retailer</option>
                        <option>Food Processor</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">City / Mandi Yard</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="e.g. Pune"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">GST Number (Optional)</label>
                      <input
                        type="text"
                        name="gstNumber"
                        value={formData.gstNumber}
                        onChange={handleChange}
                        placeholder="27AABCU9603R1ZM"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Mandi License #</label>
                      <input
                        type="text"
                        name="mandiLicenseNumber"
                        value={formData.mandiLicenseNumber}
                        onChange={handleChange}
                        placeholder="MND-MH-2026-889"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {role === 'CUSTOMER' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Address (Street / Flat)</label>
                    <input
                      type="text"
                      required
                      name="deliveryAddress"
                      value={formData.deliveryAddress}
                      onChange={handleChange}
                      placeholder="e.g. Flat 402, Green Acres Apartment"
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                      <input
                        type="text"
                        name="customerCity"
                        value={formData.customerCity}
                        onChange={handleChange}
                        placeholder="e.g. Pune"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleChange}
                        placeholder="e.g. 411038"
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all"
            >
              {loading ? 'Submitting Info...' : 'Continue to OTP Verification →'}
            </button>

            <div className="text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-emerald-700 hover:underline">
                Sign In
              </Link>
            </div>
          </form>
        ) : (
          /* Step 2: OTP Verification */
          <form onSubmit={handleVerifyOtp} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <Phone className="w-6 h-6" />
            </div>

            <h3 className="font-bold text-lg text-slate-900">Verify Mobile OTP</h3>
            <p className="text-xs text-slate-500">
              Enter the 6-digit OTP sent to <strong className="font-mono text-slate-800">+91 {formData.mobile}</strong>.
            </p>

            <div className="bg-emerald-50 p-2.5 rounded-xl text-xs text-emerald-900 font-medium">
              Demo Simulation OTP: <strong className="font-mono text-emerald-700 font-bold">123456</strong>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl text-left">
                ⚠️ {error}
              </div>
            )}

            <input
              type="text"
              required
              maxLength="6"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-48 mx-auto p-3 text-center tracking-widest text-lg font-mono font-bold rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
            />

            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Verifying...' : 'Verify OTP & Proceed to Sign In →'}
            </button>

            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  navigate('/login', {
                    state: {
                      registered: true,
                      mobile: formData.mobile,
                      message: `Account created for ${formData.name || 'User'}. Please sign in with your mobile and password.`,
                    },
                  })
                }
                className="text-xs text-slate-500 hover:text-emerald-700 font-medium underline"
              >
                Skip OTP & Go Directly to Sign In →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
