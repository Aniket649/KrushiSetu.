import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  Sprout,
  Gavel,
  ShoppingBag,
  TrendingUp,
  PlusCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import TrustScoreBadge from '../../components/TrustScoreBadge';
import AgriCropImage from '../../components/AgriCropImage';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/farmers/dashboard');
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error fetching farmer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 font-semibold">Loading Farmer Sales Command Center...</p>
      </div>
    );
  }

  const { metrics, activeProducts = [], recentOrders = [], recentBids = [] } = data || {};

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider bg-emerald-700/80 px-2.5 py-0.5 rounded-full text-emerald-200">
              Farmer Command Center
            </span>
            <TrustScoreBadge score={user?.trustScore} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Namaste, {user?.name}! 🌾
          </h1>
          <p className="text-xs text-emerald-100 max-w-xl">
            Monitor real-time competitive buyer bids, compare recommended traders, and manage delivery handovers.
          </p>
        </div>

        <Link
          to="/farmer/add-product"
          className="px-5 py-3 rounded-2xl bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4 text-emerald-700" />
          <span>List New Produce Lot</span>
        </Link>
      </div>

      {/* KPI Sales Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('totalRevenue')}</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            ₹{metrics?.totalSales?.toLocaleString('en-IN') || '0'}
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Direct Bank Settled
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('pendingPayments')}</span>
            <div className="p-1.5 bg-amber-50 text-amber-700 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600">
            ₹{metrics?.pendingPaymentsAmount?.toLocaleString('en-IN') || '0'}
          </div>
          <span className="text-[10px] text-slate-500">
            {metrics?.pendingOrdersCount || 0} Orders in Escrow
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('activeListings')}</span>
            <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {metrics?.activeProductsCount || 0}
          </div>
          <span className="text-[10px] text-teal-700 font-semibold">Live in Marketplace</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>{t('liveBids')}</span>
            <div className="p-1.5 bg-purple-50 text-purple-700 rounded-lg">
              <Gavel className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {metrics?.activeBidsCount || 0}
          </div>
          <span className="text-[10px] text-purple-700 font-semibold">Competitive Offers</span>
        </div>
      </div>

      {/* AI Smart Farming & Agricultural Intelligence Tools */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 text-white shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">KrushiSetu AI Smart Farming Suite</h3>
              <p className="text-[11px] text-emerald-200">Real-time disease diagnostics, price forecasts, soil testing & cold storage</p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-1 rounded-full hidden sm:inline-block">
            Powered by VisionAI & ICAR
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
          <Link
            to="/crop-doctor"
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center border border-white/10 hover:border-emerald-400/40 transition-all group"
          >
            <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">🔬</span>
            <span className="text-xs font-bold block text-white">{t('cropDoctor')}</span>
            <span className="text-[9px] text-emerald-200">Leaf Vision AI</span>
          </Link>

          <Link
            to="/price-forecast"
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center border border-white/10 hover:border-emerald-400/40 transition-all group"
          >
            <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">📈</span>
            <span className="text-xs font-bold block text-white">{t('pricePredictor')}</span>
            <span className="text-[9px] text-emerald-200">30-Day Forecast</span>
          </Link>

          <Link
            to="/mandi-rates"
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center border border-white/10 hover:border-emerald-400/40 transition-all group"
          >
            <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">📡</span>
            <span className="text-xs font-bold block text-white">{t('mandiRates')}</span>
            <span className="text-[9px] text-emerald-200">50+ APMC Feeds</span>
          </Link>

          <Link
            to="/soil-card"
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center border border-white/10 hover:border-emerald-400/40 transition-all group"
          >
            <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">🧪</span>
            <span className="text-xs font-bold block text-white">{t('soilHealth')}</span>
            <span className="text-[9px] text-emerald-200">NPK Calculator</span>
          </Link>

          <Link
            to="/logistics"
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center border border-white/10 hover:border-emerald-400/40 transition-all group"
          >
            <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">❄️</span>
            <span className="text-xs font-bold block text-white">{t('logisticsColdStorage')}</span>
            <span className="text-[9px] text-emerald-200">Preserve Harvest</span>
          </Link>

          <Link
            to="/schemes"
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center border border-white/10 hover:border-emerald-400/40 transition-all group"
          >
            <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">🏛️</span>
            <span className="text-xs font-bold block text-white">{t('govtSchemes')}</span>
            <span className="text-[9px] text-emerald-200">PM-KISAN DBT</span>
          </Link>
        </div>
      </div>

      {/* AI Selling Decisions & Expected Net Value */}
      {(data?.sellingDecision || (data?.sellingDecisions && data.sellingDecisions.length > 0)) && (
        <div className="bg-gradient-to-br from-white via-emerald-50/40 to-teal-50/20 rounded-3xl border-2 border-emerald-500/40 p-6 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center font-black text-base shadow-md shadow-emerald-600/20">
                🌾
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 flex-wrap">
                  AI Buyer Decision & Expected Net Value
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2.5 py-0.5 rounded-full border border-emerald-200">
                    KrushiSetu Engine
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Transparent profit calculation factoring freight distance, packaging, platform fee, and payment reliability.
                </p>
              </div>
            </div>

            {data.sellingDecision && (
              <span className="self-start sm:self-auto text-xs font-black px-3 py-1 rounded-full bg-emerald-600 text-white shadow-sm flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{data.sellingDecision.recommendationStatus || 'RECOMMENDED ACTION'}</span>
              </span>
            )}
          </div>

          {data.sellingDecision && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Featured Active Produce</span>
                    <h4 className="text-lg font-black text-slate-900">{data.sellingDecision.crop}</h4>
                    <p className="text-xs text-slate-500">
                      Lot: <strong>{data.sellingDecision.quantity} {data.sellingDecision.unit}</strong> • Current High Bid: <strong>₹{data.sellingDecision.currentHighestBid}/{data.sellingDecision.unit}</strong>
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 border border-emerald-200 shadow-sm text-xs space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Top Recommended Buyer:</span>
                    <span className="font-black text-slate-900">{data.sellingDecision.recommendedBuyer}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-emerald-800">
                    <span>Payment Reliability Track Record:</span>
                    <span className="font-extrabold">{data.sellingDecision.paymentReliability}% on-time</span>
                  </div>
                  <p className="text-[11px] text-emerald-900 bg-emerald-50 p-2 rounded-xl border border-emerald-100 leading-relaxed font-medium">
                    💡 {data.sellingDecision.recommendationRationale}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-300 p-4 shadow-sm space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold text-slate-600">Expected Net Value:</span>
                  <span className="text-xl font-black text-emerald-700">
                    ₹{data.sellingDecision.expectedNetValue?.toLocaleString('en-IN')}
                  </span>
                </div>

                {data.sellingDecision.profitBreakdown && (
                  <div className="space-y-1 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between">
                      <span>Gross Value:</span>
                      <span className="font-bold text-slate-800">₹{data.sellingDecision.profitBreakdown.grossSaleValue?.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-rose-600">
                      <span>- Freight & Packaging:</span>
                      <span>-₹{((data.sellingDecision.profitBreakdown.transportCost || 0) + (data.sellingDecision.profitBreakdown.packagingCost || 0)).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-rose-600">
                      <span>- Platform Fee & Risk:</span>
                      <span>-₹{((data.sellingDecision.profitBreakdown.platformFee || 0) + (data.sellingDecision.profitBreakdown.riskCost || 0)).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}

                <Link
                  to={`/farmer/products/${data.sellingDecision.productId}/bids`}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2"
                >
                  <span>Compare Candidate Buyers ({data.sellingDecision.bidsCount || 0} Bids)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Active Products & Recent Bids Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Products (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <Sprout className="w-5 h-5 text-emerald-600" />
              Your Active Produce Auctions
            </h3>
            <Link to="/farmer/my-products" className="text-xs font-bold text-emerald-700 hover:underline">
              View All ({metrics?.totalProductsCount || 0}) →
            </Link>
          </div>

          {activeProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 space-y-2">
              <p>No active produce auctions.</p>
              <Link
                to="/farmer/add-product"
                className="inline-block text-emerald-600 font-bold underline"
              >
                + List your first crop
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeProducts.map((prod) => (
                <div
                  key={prod._id}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-all flex items-center justify-between gap-4 flex-wrap"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0">
                      <AgriCropImage
                        src={prod.images?.[0]}
                        title={prod.title}
                        category={prod.category}
                        alt={prod.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{prod.title}</h4>
                      <p className="text-xs text-slate-500">
                        {prod.quantity} {prod.unit} • Reserve: ₹{prod.minBidPrice}/{prod.unit}
                      </p>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-0.5">
                        {prod.bidsCount || 0} Bids Received
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Highest Bid</span>
                      <span className="text-lg font-black text-slate-900">
                        ₹{prod.currentHighestBid || prod.minBidPrice}
                        <span className="text-xs font-normal text-slate-500">/{prod.unit}</span>
                      </span>
                    </div>

                    <Link
                      to={`/farmer/products/${prod._id}/bids`}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm"
                    >
                      Compare Bids →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Recent Bids & Orders (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Bids Feed */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Gavel className="w-4 h-4 text-emerald-600" />
              Latest Competitive Bids on Your Lots
            </h3>

            {recentBids.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No recent bids.</p>
            ) : (
              <div className="space-y-2.5">
                {recentBids.map((bid, i) => (
                  <div
                    key={bid._id || i}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800 block">{bid.traderId?.name}</span>
                      <span className="text-[10px] text-slate-500">
                        on {bid.productId?.title} ({bid.productId?.unit})
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-slate-900 text-sm block">
                        ₹{bid.bidAmount}
                      </span>
                      <span className="text-[10px] text-emerald-700 font-semibold font-mono">
                        {new Date(bid.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders Overview */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-emerald-600" />
                Recent Orders
              </h3>
              <Link to="/farmer/orders" className="text-xs font-bold text-emerald-700 hover:underline">
                All Orders →
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-2">No completed orders yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {recentOrders.map((ord) => (
                  <div key={ord._id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                    <div>
                      <span className="font-bold text-slate-800 block">{ord.orderNumber}</span>
                      <span className="text-[10px] text-slate-500">{ord.buyerId?.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-700">₹{ord.finalAmount?.toLocaleString('en-IN')}</span>
                      <span className="text-[10px] text-slate-500 block uppercase font-bold">{ord.orderStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmerDashboard;
