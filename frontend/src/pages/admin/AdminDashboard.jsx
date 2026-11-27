import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Sprout,
  Gavel,
  ShoppingBag,
  IndianRupee,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  PieChart as PieChartIcon,
  BarChart3,
  Activity,
  Cpu,
  Truck,
  Sparkles,
  ArrowUpRight,
  ShieldAlert,
  Layers,
  RefreshCw,
  CheckSquare,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [timeframe, setTimeframe] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { socket } = useSocket();

  const fetchDashboardData = async (tf = timeframe) => {
    try {
      const [mRes, aRes] = await Promise.all([
        api.get('/admin/metrics'),
        api.get(`/admin/analytics?timeframe=${tf}`),
      ]);

      if (mRes.success) setMetrics(mRes.data);
      if (aRes.success) setAnalytics(aRes.data);
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(timeframe);
  }, [timeframe]);

  // Real-time socket sync
  useEffect(() => {
    if (!socket) return;
    const handleAdminUpdate = () => {
      fetchDashboardData(timeframe);
    };
    socket.on('adminNewBid', handleAdminUpdate);
    socket.on('notification', handleAdminUpdate);

    return () => {
      socket.off('adminNewBid', handleAdminUpdate);
      socket.off('notification', handleAdminUpdate);
    };
  }, [socket, timeframe]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData(timeframe);
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
          Connecting to KrushiSetu Live MongoDB Governance Database...
        </p>
      </div>
    );
  }

  const COLORS = ['#16a34a', '#0284c7', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

  const liveShowcase = metrics?.liveShowcase;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* 1. SIH Header & Executive Control Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-emerald-800/30">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-0.5 rounded-full inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              SIH Problem Statement SIH26033
            </span>
            <span className="text-[10px] font-bold text-slate-400">
              Direct Farmer-to-Buyer Marketplace & Intelligent Bidding
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            KrushiSetu Executive Command Center
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Real-time multi-mandi transaction monitoring, AI buyer decision engine auditing, algorithmic risk surveillance, and cold-chain logistics coordination.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-3.5 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 shadow-sm transition-all flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
            <span>Sync Live Data</span>
          </button>
          <Link
            to="/admin/farmers"
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Pending Farmers ({metrics?.users?.pendingFarmers || 0})</span>
          </Link>
          <Link
            to="/admin/complaints"
            className="px-4 py-2.5 bg-rose-600/90 hover:bg-rose-600 text-white font-bold text-xs rounded-xl border border-rose-500 shadow-md transition-all flex items-center gap-1.5"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Disputes ({metrics?.openComplaintsCount || 0})</span>
          </Link>
        </div>
      </div>

      {/* 2. Top 12 Comprehensive KPI Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-600" />
            Core Platform Vital Metrics (Live MongoDB)
          </h2>
          <span className="text-[10px] text-slate-400 font-semibold">100% Direct Aggregation</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {/* Card 1: Total Users */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Total Users</span>
              <Users className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="text-xl font-black text-slate-900">{metrics?.users?.totalUsers || 0}</div>
            <div className="text-[10px] text-slate-500 font-medium">Registered Platform Users</div>
          </div>

          {/* Card 2: Active Farmers */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
              <span>Active Farmers</span>
              <Sprout className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-emerald-700">{metrics?.users?.totalFarmers || 0}</div>
            <div className="text-[10px] text-emerald-600 font-bold">5 State Mandis</div>
          </div>

          {/* Card 3: Verified Buyers */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-amber-700 font-semibold">
              <span>Verified Buyers</span>
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-xl font-black text-slate-900">{metrics?.users?.verifiedBuyers || 0}</div>
            <div className="text-[10px] text-slate-500 font-medium">GST & Mandi Verified</div>
          </div>

          {/* Card 4: Active Customers */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-teal-700 font-semibold">
              <span>Customers</span>
              <ShoppingBag className="w-3.5 h-3.5 text-teal-600" />
            </div>
            <div className="text-xl font-black text-slate-900">{metrics?.users?.totalCustomers || 0}</div>
            <div className="text-[10px] text-slate-500 font-medium">Direct Consumers</div>
          </div>

          {/* Card 5: Pending Farmer Verification */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-amber-300 transition-all">
            <div className="flex items-center justify-between text-xs text-amber-600 font-bold">
              <span>Pending Farmers</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="text-xl font-black text-amber-600">{metrics?.users?.pendingFarmers || 0}</div>
            <div className="text-[10px] text-amber-700 font-bold">Awaiting Land Audit</div>
          </div>

          {/* Card 6: Pending Products */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-amber-300 transition-all">
            <div className="flex items-center justify-between text-xs text-amber-600 font-bold">
              <span>Pending Produce</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="text-xl font-black text-amber-600">{metrics?.products?.pendingProducts || 0}</div>
            <div className="text-[10px] text-amber-700 font-bold">Quality Verification</div>
          </div>

          {/* Card 7: Active Auctions */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-purple-700 font-bold">
              <span>Active Auctions</span>
              <Gavel className="w-3.5 h-3.5 text-purple-600" />
            </div>
            <div className="text-xl font-black text-purple-700">{metrics?.auctions?.activeAuctions || 0}</div>
            <div className="text-[10px] text-purple-600 font-bold">Live Rooms</div>
          </div>

          {/* Card 8: Today's Bids */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-slate-700 font-semibold">
              <span>Today's Bids</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-slate-900">{metrics?.auctions?.todayBids || 0}</div>
            <div className="text-[10px] text-slate-500 font-medium">Total: {metrics?.auctions?.totalBids || 0}</div>
          </div>

          {/* Card 9: Total Orders */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-slate-700 font-semibold">
              <span>Orders</span>
              <Truck className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-xl font-black text-slate-900">{metrics?.orders?.totalOrders || 0}</div>
            <div className="text-[10px] text-emerald-600 font-bold">{metrics?.orders?.completedOrders || 0} Completed</div>
          </div>

          {/* Card 10: Gross GMV / Revenue */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
              <span>Platform GMV</span>
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-emerald-700">
              ₹{(metrics?.orders?.totalTransactionValue || 0).toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-emerald-600 font-bold">Direct Settled</div>
          </div>

          {/* Card 11: Pending Complaints */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-rose-300 transition-all">
            <div className="flex items-center justify-between text-xs text-rose-600 font-bold">
              <span>Disputes</span>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
            </div>
            <div className="text-xl font-black text-rose-600">{metrics?.openComplaintsCount || 0}</div>
            <div className="text-[10px] text-rose-700 font-bold">Active Grievances</div>
          </div>

          {/* Card 12: High Risk Alerts */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1 hover:border-rose-300 transition-all">
            <div className="flex items-center justify-between text-xs text-rose-600 font-bold">
              <span>Risk Alerts</span>
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
            </div>
            <div className="text-xl font-black text-rose-600">{metrics?.highRiskAlertsCount || 0}</div>
            <div className="text-[10px] text-rose-700 font-bold">Auction Guardian</div>
          </div>
        </div>
      </div>

      {/* 3. Section 40: KRUSHISETU INTELLIGENCE OVERVIEW & LIVE AUCTION SHOWCASE */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              Core SIH Innovation Showcase
            </span>
            <h2 className="text-xl font-black mt-2 text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-400" />
              KrushiSetu Intelligence Overview & Decision Engine
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live algorithmic demonstration of "Highest Bid ≠ Best Buyer" multi-dimensional optimization.
            </p>
          </div>

          <Link
            to="/admin/recommendations"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>Full Decision Audit</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {liveShowcase ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Auction Info */}
            <div className="lg:col-span-4 bg-slate-800/80 p-5 rounded-2xl border border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  LIVE AUCTION LOT
                </span>
                <span className="text-xs text-slate-400 font-mono">Lot #{liveShowcase.auctionId?.toString().slice(-6)}</span>
              </div>

              <div>
                <h3 className="text-lg font-black text-white">{liveShowcase.cropTitle}</h3>
                <p className="text-xs text-slate-400">Lot Size: {liveShowcase.quantity?.toLocaleString('en-IN')} {liveShowcase.unit} ({liveShowcase.category})</p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Highest Bid Offer</span>
                  <strong className="text-base text-amber-400 font-black">₹{liveShowcase.highestBid}/{liveShowcase.unit}</strong>
                  <span className="text-[10px] text-slate-400 block truncate max-w-[120px]">{liveShowcase.highestBidderName}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase">Recommended Offer</span>
                  <strong className="text-base text-emerald-400 font-black">₹{liveShowcase.recommendedBidAmount}/{liveShowcase.unit}</strong>
                  <span className="text-[10px] text-emerald-300 font-bold block truncate max-w-[120px]">{liveShowcase.recommendedBuyer}</span>
                </div>
              </div>
            </div>

            {/* Middle & Right: Multi-Factor Decision Breakdown */}
            <div className="lg:col-span-8 bg-slate-800/40 p-5 rounded-2xl border border-slate-700/80 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Decision Score</span>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">{liveShowcase.decisionScore}/100</div>
                  <span className="text-[9px] text-emerald-300 font-semibold">Top Ranked</span>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Risk Level</span>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">LOW</div>
                  <span className="text-[9px] text-slate-400 font-semibold">Risk: {liveShowcase.riskScore}/100</span>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Expected Net Value</span>
                  <div className="text-xl font-black text-white mt-0.5">₹{liveShowcase.expectedNetValue?.toLocaleString('en-IN')}</div>
                  <span className="text-[9px] text-emerald-400 font-semibold">After Freight & Escrow</span>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Engine Status</span>
                  <div className="text-xl font-black text-emerald-400 mt-0.5">ACTIVE</div>
                  <span className="text-[9px] text-slate-400 font-semibold">7-Factor Weighted</span>
                </div>
              </div>

              <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-200">
                <strong>Why Recommended:</strong> "{liveShowcase.recommendationRationale}"
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-400">
            No live auction showcase currently available.
          </div>
        )}
      </div>

      {/* 4. Multi-Timeframe Analytics & Charts Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Platform Growth & Transactional Analytics
            </h2>
            <p className="text-xs text-slate-500">
              Aggregated from MongoDB collections across selected reporting intervals.
            </p>
          </div>

          {/* Timeframe Filter Buttons */}
          <div className="flex items-center gap-1.5 bg-slate-200/80 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
            {[
              { key: 'today', label: 'Today' },
              { key: '7d', label: '7 Days' },
              { key: '30d', label: '30 Days' },
              { key: '3m', label: '3 Months' },
              { key: 'all', label: 'All Time' },
            ].map((tf) => (
              <button
                key={tf.key}
                onClick={() => setTimeframe(tf.key)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  timeframe === tf.key
                    ? 'bg-white text-slate-900 shadow-sm font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart 1: Revenue Timeline (7 cols) */}
          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-emerald-600" />
                  Monthly Transaction GMV & Escrow Settlements
                </h3>
                <p className="text-[11px] text-slate-500">Gross Value Settled Directly to Farmer Accounts</p>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Direct Escrow
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.revenueTimeline || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(val) => [`₹${val?.toLocaleString('en-IN')}`, 'Gross Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#16a34a" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Category Distribution Pie (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-emerald-600" />
                Produce Category Listing Breakdown
              </h3>
              <p className="text-[11px] text-slate-500">Distribution by crop listing volume</p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.categoryDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {(analytics?.categoryDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: User Growth Bar Chart (6 cols) */}
          <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-600" />
                Farmer, Buyer & Customer Onboarding Growth
              </h3>
              <p className="text-[11px] text-slate-500">Monthly active user signups by role</p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.userGrowth || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="farmers" name="Farmers" fill="#16a34a" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="traders" name="Buyers & Traders" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="customers" name="Customers" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Quality Grade Distribution (6 cols) */}
          <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-emerald-600" />
                Produce Quality Grade Distribution
              </h3>
              <p className="text-[11px] text-slate-500">Assessed produce grades on the marketplace</p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.qualityDistribution || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="value" name="Produce Lots" fill="#15803d" radius={[6, 6, 0, 0]}>
                    {(analytics?.qualityDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#16a34a'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
