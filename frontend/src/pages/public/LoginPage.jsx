import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Sprout, Phone, Lock, ArrowRight, AlertCircle, CheckCircle2, ShieldCheck, User, Store, ShoppingBag } from 'lucide-react';

const LoginPage = () => {
  const { login, loading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const passwordInputRef = useRef(null);

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Check if user just registered or verified OTP
    const passedMobile = location.state?.mobile || searchParams.get('mobile') || '';
    const isRegistered = location.state?.registered || searchParams.get('registered') === 'true';
    const customMsg = location.state?.message || searchParams.get('message') || '';

    if (passedMobile) {
      setMobile(passedMobile);
    }

    if (isRegistered || customMsg) {
      setSuccessMessage(
        customMsg || 'Registration completed successfully! Please enter your password to sign in and enter KrushiSetu.'
      );
      if (passedMobile && passwordInputRef.current) {
        setTimeout(() => passwordInputRef.current?.focus(), 150);
      }
    }
  }, [location, searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const res = await login(mobile, password);
    if (res.success) {
      if (res.role === 'FARMER') navigate('/farmer/dashboard');
      else if (res.role === 'TRADER' || res.role === 'BUYER') navigate('/buyer/dashboard');
      else if (res.role === 'ADMIN') navigate('/admin/dashboard');
      else if (res.role === 'CUSTOMER') navigate('/customer/dashboard');
      else navigate('/marketplace');
    } else {
      setError(res.message || 'Login failed. Please check credentials.');
    }
  };

  const fillCredentials = (mob, pwd) => {
    setMobile(mob);
    setPassword(pwd);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-600/30">
            <Sprout className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Sign in to KrushiSetu</h2>
          <p className="text-xs text-slate-500">
            Enter your registered mobile number and password to access your dashboard.
          </p>
        </div>

        {/* Post-Registration Success Notification Banner */}
        {successMessage && (
          <div className="p-4 bg-emerald-50 border-2 border-emerald-300 text-emerald-950 text-xs rounded-2xl flex items-start gap-3 shadow-sm animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-emerald-950 text-sm">Registration Successful!</p>
              <p className="text-emerald-800 leading-relaxed font-medium">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile (e.g. 9999999999)"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={passwordInputRef}
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : 'Sign In to Account'}
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* One-Click Demo Role Accounts */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block text-center">
              Quick One-Click Demo Credentials
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => fillCredentials('9999999999', 'admin123')}
                className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 flex items-center justify-center gap-1.5 transition-all"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                Platform Admin
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('9822011111', 'farmer123')}
                className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center gap-1.5 transition-all"
              >
                <Sprout className="w-3.5 h-3.5 text-emerald-600" />
                Farmer Seller
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('9850022222', 'trader123')}
                className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center gap-1.5 transition-all"
              >
                <Store className="w-3.5 h-3.5 text-amber-600" />
                Verified Buyer
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('9890033333', 'customer123')}
                className="p-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 flex items-center justify-center gap-1.5 transition-all"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-teal-600" />
                Direct Customer
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-emerald-700 hover:underline">
              Register as Farmer, Buyer, or Customer
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
