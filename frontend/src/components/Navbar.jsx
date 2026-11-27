import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import NotificationDropdown from './NotificationDropdown';
import TrustScoreBadge from './TrustScoreBadge';
import {
  Sprout,
  Globe,
  User,
  LogOut,
  LayoutDashboard,
  Store,
  ShoppingCart,
  ShieldCheck,
  Package,
  PlusCircle,
  Gavel,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Users,
  ChevronDown,
  Menu,
  X,
  Truck,
  Bot,
  Sparkles,
  TrendingUp,
  Activity,
  FlaskConical,
  Warehouse,
  Landmark,
  ShoppingBag,
  HelpCircle,
  Home,
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout, role, cartCount, isFarmer, isBuyer, isCustomer, isAdmin } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const getDashboardLink = () => {
    if (isFarmer) return '/farmer/dashboard';
    if (isBuyer) return '/buyer/dashboard';
    if (isAdmin) return '/admin/dashboard';
    if (isCustomer) return '/customer/dashboard';
    return '/marketplace';
  };

  const sellProduceRoute = !isAuthenticated
    ? '/login?redirect=/farmer/add-product'
    : isFarmer
    ? '/farmer/add-product'
    : '/farmer/dashboard';

  const ordersRoute = !isAuthenticated
    ? '/login?redirect=/marketplace'
    : isFarmer
    ? '/farmer/orders'
    : isBuyer
    ? '/buyer/orders'
    : isCustomer
    ? '/customer/orders'
    : '/admin/orders';

  const getRoleBadge = () => {
    if (isFarmer) {
      return {
        label: 'Farmer',
        bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dot: 'bg-emerald-600',
      };
    }
    if (isBuyer) {
      return {
        label: 'Buyer',
        bg: 'bg-amber-50 text-amber-800 border-amber-200',
        dot: 'bg-amber-600',
      };
    }
    if (isAdmin) {
      return {
        label: 'Admin',
        bg: 'bg-purple-50 text-purple-800 border-purple-200',
        dot: 'bg-purple-600',
      };
    }
    return {
      label: 'Customer',
      bg: 'bg-teal-50 text-teal-800 border-teal-200',
      dot: 'bg-teal-600',
    };
  };

  const languages = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'hi', label: 'हिन्दी', short: 'HI' },
    { code: 'mr', label: 'मराठी', short: 'MR' },
  ];

  const roleBadge = getRoleBadge();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-2xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0F3A22] via-emerald-700 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-950/20 group-hover:scale-105 transition-transform border border-emerald-400/30">
            <Sprout className="w-6 h-6 text-emerald-100" />
          </div>
          <div>
            <span className="font-black text-xl tracking-tight text-slate-900 flex items-center gap-1">
              Krushi<span className="text-emerald-700">Setu</span>
            </span>
            <span className="text-[10px] text-stone-500 font-semibold tracking-wider block -mt-1 uppercase">
              Agricultural Marketplace
            </span>
          </div>
        </Link>

        {/* Primary Desktop Navigation: Home, Marketplace, Sell Produce, My Orders, KrishiSevak, Agri Tools */}
        <nav className="hidden lg:flex items-center gap-6 text-xs sm:text-sm font-bold text-slate-700">
          <Link
            to="/"
            className={`flex items-center gap-1.5 hover:text-emerald-700 transition-colors ${
              location.pathname === '/' ? 'text-emerald-800 font-extrabold' : ''
            }`}
          >
            <Home className="w-4 h-4" />
            <span>{t('home')}</span>
          </Link>

          <Link
            to="/marketplace"
            className={`flex items-center gap-1.5 hover:text-emerald-700 transition-colors ${
              location.pathname === '/marketplace' ? 'text-emerald-800 font-extrabold' : ''
            }`}
          >
            <Store className="w-4 h-4" />
            <span>{t('marketplace')}</span>
          </Link>

          <Link
            to={sellProduceRoute}
            className={`flex items-center gap-1.5 hover:text-emerald-700 transition-colors ${
              location.pathname === '/farmer/add-product' ? 'text-emerald-800 font-extrabold' : ''
            }`}
          >
            <PlusCircle className="w-4 h-4 text-emerald-700" />
            <span>{t('sellProduce')}</span>
          </Link>

          <Link
            to={ordersRoute}
            className={`flex items-center gap-1.5 hover:text-emerald-700 transition-colors ${
              location.pathname.includes('/orders') ? 'text-emerald-800 font-extrabold' : ''
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t('myOrders')}</span>
          </Link>

          {/* KrishiSevak Direct Link */}
          <Link
            to="/assistant"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
              location.pathname === '/assistant'
                ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Bot className="w-4 h-4 text-emerald-600" />
            <span>{t('krishiSevak')}</span>
          </Link>

          {/* Agri Tools Dropdown (with clean Lucide icons) */}
          <div className="relative group">
            <button className="flex items-center gap-1 hover:text-emerald-700 transition-colors py-2 text-slate-600">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('agriTools')}</span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            <div className="absolute left-0 mt-1 w-64 bg-white rounded-2xl shadow-xl border border-stone-200 p-2 hidden group-hover:block z-50 animate-fade-in">
              <Link
                to="/crop-doctor"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl transition-colors"
              >
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <div>
                  <span className="block font-bold">{t('cropDoctor')}</span>
                  <span className="text-[10px] text-slate-400">Leaf Pathology Vision AI</span>
                </div>
              </Link>
              <Link
                to="/price-forecast"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl transition-colors"
              >
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <div>
                  <span className="block font-bold">{t('pricePredictor')}</span>
                  <span className="text-[10px] text-slate-400">30-Day APMC Forecast</span>
                </div>
              </Link>
              <Link
                to="/mandi-rates"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl transition-colors"
              >
                <Activity className="w-4 h-4 text-emerald-700" />
                <div>
                  <span className="block font-bold">{t('mandiRates')}</span>
                  <span className="text-[10px] text-slate-400">Live Multi-Mandi Feed</span>
                </div>
              </Link>
              <Link
                to="/soil-card"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl transition-colors"
              >
                <FlaskConical className="w-4 h-4 text-emerald-700" />
                <div>
                  <span className="block font-bold">{t('soilHealth')}</span>
                  <span className="text-[10px] text-slate-400">NPK Fertilizer Prescription</span>
                </div>
              </Link>
              <Link
                to="/logistics"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl transition-colors"
              >
                <Warehouse className="w-4 h-4 text-emerald-700" />
                <div>
                  <span className="block font-bold">{t('logisticsColdStorage')}</span>
                  <span className="text-[10px] text-slate-400">Cold Storage & Reefer Fleet</span>
                </div>
              </Link>
              <Link
                to="/schemes"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl transition-colors"
              >
                <Landmark className="w-4 h-4 text-emerald-700" />
                <div>
                  <span className="block font-bold">{t('govtSchemes')}</span>
                  <span className="text-[10px] text-slate-400">PM-KISAN, PMFBY, PoCRA</span>
                </div>
              </Link>
              <Link
                to="/how-it-works"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl transition-colors border-t border-stone-100"
              >
                <HelpCircle className="w-4 h-4 text-stone-500" />
                <div>
                  <span className="block font-bold">{t('howItWorks')}</span>
                  <span className="text-[10px] text-slate-400">Auction Lifecycle & Escrow</span>
                </div>
              </Link>
            </div>
          </div>
        </nav>

        {/* Right Section: Cart, Language, Notification, User / Auth */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Cart Icon for Customer or Guests */}
          {(!isAuthenticated || isCustomer) && (
            <Link
              to="/customer/cart"
              className="relative p-2 text-slate-700 hover:text-emerald-700 hover:bg-stone-100 rounded-xl transition-colors"
              title="Shopping Cart"
              aria-label="View Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-700 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Language Switcher */}
          <div className="relative group">
            <button
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-stone-100 hover:bg-stone-200 px-2.5 py-1.5 rounded-xl transition-colors border border-stone-200"
              aria-label="Select Language"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700" />
              <span>{languages.find((l) => l.code === language)?.short || 'EN'}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            <div className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-xl border border-stone-200 py-1 hidden group-hover:block z-50 animate-fade-in">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-emerald-50 ${
                    language === l.code ? 'font-bold text-emerald-800 bg-emerald-50/60' : 'text-slate-700'
                  }`}
                >
                  <span>{l.label}</span>
                  <span className="text-[10px] text-slate-400">{l.short}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Notifications */}
          {isAuthenticated && <NotificationDropdown />}

          {/* User Account / Profile Dropdown */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-stone-100 transition-colors border border-stone-200"
                aria-label="User Account Menu"
              >
                <div className="w-8 h-8 rounded-full bg-[#0F3A22] text-white font-bold flex items-center justify-center text-xs shadow-sm">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden lg:block text-left">
                  <span className="block text-xs font-bold text-slate-800 leading-tight">
                    {user?.name}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 rounded border ${roleBadge.bg}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${roleBadge.dot}`} />
                    {roleBadge.label}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-stone-200 p-2 z-50 animate-fade-in divide-y divide-stone-100">
                  <div className="p-2 mb-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">{user?.mobile}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${roleBadge.bg}`}>
                        {roleBadge.label}
                      </span>
                      <TrustScoreBadge score={user?.trustScore} size="sm" />
                    </div>
                  </div>

                  {/* Role Specific Navigation Links */}
                  <div className="py-1">
                    <Link
                      to={getDashboardLink()}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl"
                    >
                      <LayoutDashboard className="w-4 h-4 text-emerald-700" />
                      <span>{roleBadge.label} Dashboard</span>
                    </Link>

                    {isFarmer && (
                      <>
                        <Link
                          to="/farmer/my-products"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl"
                        >
                          <Package className="w-4 h-4 text-emerald-700" />
                          <span>My Produce Listings</span>
                        </Link>
                        <Link
                          to="/farmer/add-product"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl"
                        >
                          <PlusCircle className="w-4 h-4 text-emerald-700" />
                          <span>Post New Produce</span>
                        </Link>
                        <Link
                          to="/farmer/bids"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl"
                        >
                          <Gavel className="w-4 h-4 text-emerald-700" />
                          <span>Live Auction Bids</span>
                        </Link>
                        <Link
                          to="/farmer/orders"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl"
                        >
                          <Truck className="w-4 h-4 text-emerald-700" />
                          <span>Dispatches & Orders</span>
                        </Link>
                        <Link
                          to="/farmer/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 rounded-xl"
                        >
                          <User className="w-4 h-4 text-emerald-700" />
                          <span>Farmer Profile</span>
                        </Link>
                      </>
                    )}

                    {isBuyer && (
                      <>
                        <Link
                          to="/marketplace"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-800 rounded-xl"
                        >
                          <Store className="w-4 h-4 text-amber-700" />
                          <span>Browse Produce</span>
                        </Link>
                        <Link
                          to="/buyer/bids"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-800 rounded-xl"
                        >
                          <Gavel className="w-4 h-4 text-amber-700" />
                          <span>My Active Bids</span>
                        </Link>
                        <Link
                          to="/buyer/orders"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-800 rounded-xl"
                        >
                          <Truck className="w-4 h-4 text-amber-700" />
                          <span>Won Lots & Orders</span>
                        </Link>
                        <Link
                          to="/buyer/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-800 rounded-xl"
                        >
                          <User className="w-4 h-4 text-amber-700" />
                          <span>Buyer Profile</span>
                        </Link>
                      </>
                    )}

                    {isAdmin && (
                      <>
                        <Link
                          to="/admin/farmers"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-800 rounded-xl"
                        >
                          <ShieldCheck className="w-4 h-4 text-purple-700" />
                          <span>Farmer Verification</span>
                        </Link>
                        <Link
                          to="/admin/products"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-800 rounded-xl"
                        >
                          <Package className="w-4 h-4 text-purple-700" />
                          <span>Listing Review</span>
                        </Link>
                        <Link
                          to="/admin/audit-logs"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-800 rounded-xl"
                        >
                          <FileText className="w-4 h-4 text-purple-700" />
                          <span>Audit Logs</span>
                        </Link>
                      </>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-xl"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs font-bold text-slate-700 hover:text-emerald-700 px-3 py-2 rounded-xl transition-colors"
              >
                {t('login')}
              </Link>
              <Link
                to="/register"
                className="text-xs font-bold text-white bg-[#0F3A22] hover:bg-emerald-800 px-4 py-2 rounded-xl shadow-sm transition-all"
              >
                {t('register')}
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:text-slate-900 rounded-xl hover:bg-stone-100"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-stone-200 px-4 pt-3 pb-6 space-y-3 animate-fade-in">
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-stone-100">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-50 text-xs font-bold text-slate-800"
            >
              <Home className="w-4 h-4 text-emerald-700" />
              <span>{t('home')}</span>
            </Link>
            <Link
              to="/marketplace"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-50 text-xs font-bold text-slate-800"
            >
              <Store className="w-4 h-4 text-emerald-700" />
              <span>{t('marketplace')}</span>
            </Link>
            <Link
              to={sellProduceRoute}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 text-xs font-bold text-emerald-900"
            >
              <PlusCircle className="w-4 h-4 text-emerald-700" />
              <span>{t('sellProduce')}</span>
            </Link>
            <Link
              to={ordersRoute}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-50 text-xs font-bold text-slate-800"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-700" />
              <span>{t('myOrders')}</span>
            </Link>
          </div>

          <Link
            to="/assistant"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between p-3 rounded-xl bg-[#0F3A22] text-white text-xs font-bold"
          >
            <span className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-300" />
              <span>KrishiSevak Assistant (कृषीसेवक)</span>
            </span>
            <span className="text-[10px] bg-emerald-700 px-2 py-0.5 rounded text-emerald-100">Ask Help</span>
          </Link>

          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pt-2">Agri Tools</p>
          <div className="space-y-1">
            <Link
              to="/crop-doctor"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-xs font-semibold text-slate-700"
            >
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>{t('cropDoctor')}</span>
            </Link>
            <Link
              to="/price-forecast"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-xs font-semibold text-slate-700"
            >
              <TrendingUp className="w-4 h-4 text-emerald-700" />
              <span>{t('pricePredictor')}</span>
            </Link>
            <Link
              to="/mandi-rates"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-xs font-semibold text-slate-700"
            >
              <Activity className="w-4 h-4 text-emerald-700" />
              <span>{t('mandiRates')}</span>
            </Link>
            <Link
              to="/soil-card"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-xs font-semibold text-slate-700"
            >
              <FlaskConical className="w-4 h-4 text-emerald-700" />
              <span>{t('soilHealth')}</span>
            </Link>
            <Link
              to="/logistics"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-xs font-semibold text-slate-700"
            >
              <Warehouse className="w-4 h-4 text-emerald-700" />
              <span>{t('logisticsColdStorage')}</span>
            </Link>
            <Link
              to="/schemes"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-xs font-semibold text-slate-700"
            >
              <Landmark className="w-4 h-4 text-emerald-700" />
              <span>{t('govtSchemes')}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
