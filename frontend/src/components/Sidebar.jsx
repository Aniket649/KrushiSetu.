import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  LayoutDashboard,
  Sprout,
  PlusCircle,
  Gavel,
  ShoppingBag,
  IndianRupee,
  AlertTriangle,
  User,
  ShieldCheck,
  CheckSquare,
  Users,
  FileText,
  TrendingUp,
  Store,
  ShoppingCart,
  Truck,
  CheckCircle2,
  Activity,
  Cpu,
  HelpCircle,
  Layers,
  Sparkles,
  CreditCard,
  MessageSquare,
  QrCode,
  Bell,
  Eye,
  ShieldAlert,
  Map,
  ClipboardList,
} from 'lucide-react';

const Sidebar = () => {
  const { role, user, isFarmer, isBuyer, isCustomer, isAdmin, cartCount } = useAuth();
  const { t } = useLanguage();

  const farmerLinks = [
    { to: '/farmer/dashboard', label: t('dashboard'), icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/farmer/add-product', label: t('addNewProduct'), icon: <PlusCircle className="w-4 h-4" /> },
    { to: '/farmer/my-products', label: t('myProducts'), icon: <Sprout className="w-4 h-4" /> },
    { to: '/farmer/produce', label: '📦 My Produce', icon: <Sprout className="w-4 h-4" /> },
    { to: '/farms', label: '🌾 My Farm', icon: <Map className="w-4 h-4" /> },
    { to: '/farmer/bids', label: 'Live Auction Bids', icon: <Gavel className="w-4 h-4" /> },
    { to: '/farmer/orders', label: t('orders'), icon: <Truck className="w-4 h-4" /> },
    { to: '/farmer/earnings', label: t('earnings'), icon: <IndianRupee className="w-4 h-4" /> },
    { to: '/crop-doctor', label: t('cropDoctor'), icon: <span className="text-sm">🔬</span> },
    { to: '/price-forecast', label: t('pricePredictor'), icon: <span className="text-sm">📈</span> },
    { to: '/mandi-rates', label: t('mandiRates'), icon: <span className="text-sm">📡</span> },
    { to: '/soil-card', label: t('soilHealth'), icon: <span className="text-sm">🧪</span> },
    { to: '/logistics', label: t('logisticsColdStorage'), icon: <span className="text-sm">❄️</span> },
    { to: '/schemes', label: t('govtSchemes'), icon: <span className="text-sm">🏛️</span> },
    { to: '/farmer/complaints', label: t('complaints'), icon: <AlertTriangle className="w-4 h-4" /> },
    { to: '/farmer/profile', label: t('profile'), icon: <User className="w-4 h-4" /> },
  ];

  const buyerLinks = [
    { to: '/buyer/dashboard', label: 'Buyer Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/marketplace', label: 'Matched Produce', icon: <Store className="w-4 h-4" /> },
    { to: '/buyer/bids', label: 'Active Bids', icon: <Gavel className="w-4 h-4" /> },
    { to: '/buyer/orders', label: 'Won Auctions & Orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { to: '/buyer/requirements', label: 'My Requirements', icon: <ClipboardList className="w-4 h-4" /> },
    { to: '/mandi-rates', label: t('mandiRates'), icon: <span className="text-sm">📡</span> },
    { to: '/price-forecast', label: t('pricePredictor'), icon: <span className="text-sm">📈</span> },
    { to: '/logistics', label: t('logisticsColdStorage'), icon: <span className="text-sm">❄️</span> },
    { to: '/buyer/profile', label: 'Buyer Profile', icon: <User className="w-4 h-4" /> },
  ];

  const customerLinks = [
    { to: '/customer/dashboard', label: 'Customer Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/marketplace', label: 'Fresh Farm Produce', icon: <Store className="w-4 h-4" /> },
    {
      to: '/customer/cart',
      label: `Shopping Cart ${cartCount > 0 ? `(${cartCount})` : ''}`,
      icon: <ShoppingCart className="w-4 h-4" />,
    },
    { to: '/customer/orders', label: 'My Farm Orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { to: '/logistics', label: 'Direct Logistics', icon: <Truck className="w-4 h-4" /> },
    { to: '/customer/profile', label: 'Delivery Profile', icon: <User className="w-4 h-4" /> },
  ];

  // Section 28: Hierarchical Enterprise Admin Navigation
  const adminSections = [
    {
      title: null,
      links: [
        { to: '/admin/dashboard', label: 'Command Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      ],
    },
    {
      title: 'USER MANAGEMENT',
      links: [
        { to: '/admin/farmers', label: 'Farmers', icon: <Sprout className="w-4 h-4" /> },
        { to: '/admin/buyers', label: 'Buyers & Traders', icon: <ShieldCheck className="w-4 h-4" /> },
        { to: '/admin/customers', label: 'Customers', icon: <ShoppingCart className="w-4 h-4" /> },
        { to: '/admin/users', label: 'All Users & RBAC', icon: <Users className="w-4 h-4" /> },
      ],
    },
    {
      title: 'MARKETPLACE',
      links: [
        { to: '/admin/products', label: 'Produce Listings', icon: <CheckSquare className="w-4 h-4" /> },
        { to: '/admin/auctions', label: 'Live Auctions', icon: <Gavel className="w-4 h-4" /> },
        { to: '/admin/bids', label: 'All Bids Stream', icon: <Activity className="w-4 h-4" /> },
      ],
    },
    {
      title: 'INTELLIGENCE',
      links: [
        { to: '/admin/buyer-intelligence', label: 'Buyer Intelligence', icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
        { to: '/admin/recommendations', label: 'Decision Engine Audit', icon: <Cpu className="w-4 h-4 text-emerald-500" /> },
        { to: '/admin/price-intelligence', label: 'Price Intelligence', icon: <TrendingUp className="w-4 h-4 text-blue-500" /> },
        { to: '/admin/demand-forecast', label: 'Demand Forecast', icon: <Layers className="w-4 h-4 text-purple-500" /> },
        { to: '/admin/risk-monitor', label: 'Risk & Fraud Monitor', icon: <ShieldAlert className="w-4 h-4 text-rose-500" /> },
      ],
    },
    {
      title: 'OPERATIONS',
      links: [
        { to: '/admin/orders', label: 'Orders & Escrow', icon: <ShoppingBag className="w-4 h-4" /> },
        { to: '/admin/payments', label: 'Payment Ledger', icon: <CreditCard className="w-4 h-4" /> },
        { to: '/admin/logistics', label: 'Logistics & Routes', icon: <Truck className="w-4 h-4" /> },
        { to: '/admin/deliveries', label: 'Shipments & Tracking', icon: <CheckCircle2 className="w-4 h-4" /> },
      ],
    },
    {
      title: 'TRUST & SUPPORT',
      links: [
        { to: '/admin/complaints', label: 'Grievance Redressal', icon: <AlertTriangle className="w-4 h-4 text-amber-500" /> },
        { to: '/admin/reviews', label: 'Review Moderation', icon: <MessageSquare className="w-4 h-4" /> },
        { to: '/admin/traceability', label: 'Produce Traceability', icon: <QrCode className="w-4 h-4 text-teal-600" /> },
      ],
    },
    {
      title: 'SYSTEM',
      links: [
        { to: '/admin/notifications', label: 'Alerts & Broadcasts', icon: <Bell className="w-4 h-4" /> },
        { to: '/admin/audit-logs', label: 'Audit Trail Logs', icon: <FileText className="w-4 h-4" /> },
        { to: '/admin/system-health', label: 'System Health Diagnostics', icon: <Activity className="w-4 h-4 text-emerald-600" /> },
      ],
    },
  ];

  let roleLabel = 'Farmer';
  let badgeColor = 'bg-emerald-100 text-emerald-800';

  if (isBuyer) {
    roleLabel = 'Buyer';
    badgeColor = 'bg-amber-100 text-amber-800';
  } else if (isAdmin) {
    roleLabel = 'Platform Admin';
    badgeColor = 'bg-purple-100 text-purple-800';
  } else if (isCustomer) {
    roleLabel = 'Customer';
    badgeColor = 'bg-teal-100 text-teal-800';
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-3.5 flex flex-col justify-between hidden md:flex shrink-0">
      <div className="space-y-4">
        {/* User Card */}
        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-600 text-white font-black flex items-center justify-center text-sm shadow-md">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-xs text-slate-900 truncate">{user?.name}</h4>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full inline-block mt-0.5 ${badgeColor}`}>
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-4 max-h-[calc(100vh-14rem)] overflow-y-auto pr-1 text-xs custom-scrollbar">
          {isAdmin ? (
            adminSections.map((section, idx) => (
              <div key={idx} className="space-y-1">
                {section.title && (
                  <div className="text-[10px] font-black tracking-wider uppercase text-slate-400 px-3 pt-2 pb-1">
                    {section.title}
                  </div>
                )}
                <div className="space-y-0.5">
                  {section.links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/admin/dashboard'}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`
                      }
                    >
                      {link.icon}
                      <span className="truncate">{link.label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="space-y-0.5">
              {(isBuyer ? buyerLinks : isCustomer ? customerLinks : farmerLinks).map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to.endsWith('dashboard')}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {link.icon}
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>
      </div>

      {/* Trust & Support Footer */}
      <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3 text-[11px] text-emerald-900 space-y-1 mt-3">
        <p className="font-bold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          KrushiSetu Command Center
        </p>
        <p className="text-slate-600 text-[10px]">Govt SIH26033 Agricultural Platform</p>
      </div>
    </aside>
  );
};

export default Sidebar;
