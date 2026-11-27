import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Gavel,
  CheckCircle2,
  AlertCircle,
  Clock,
  IndianRupee,
  ShoppingBag,
  Store,
  ArrowRight,
  CreditCard,
  Building,
  TrendingUp,
  MapPin,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import TrustScoreBadge from '../../components/TrustScoreBadge';
import SandboxPaymentModal from '../../components/SandboxPaymentModal';

const BuyerDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payingOrder, setPayingOrder] = useState(null);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/buyers/dashboard');
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error fetching buyer dashboard:', err);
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
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 font-semibold">Loading Buyer Command Center...</p>
      </div>
    );
  }

  const { metrics, recentOrders = [], recentBids = [], matchedProduce = [] } = data || {};

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
              Verified Wholesale Buyer
            </span>
            <TrustScoreBadge score={user?.trustScore} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Welcome back, {user?.name}! 🏬
          </h1>
          <p className="text-xs text-slate-300 max-w-xl">
            Monitor real-time live auction lots, matched produce, outbid notifications, and farm-to-mandi delivery orders.
          </p>
        </div>

        <Link
          to="/marketplace"
          className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30 transition-all active:scale-95 whitespace-nowrap"
        >
          <Store className="w-4 h-4" />
          <span>Browse Matched Produce Lots</span>
        </Link>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Active Live Bids</span>
          <div className="text-2xl font-black text-amber-700">{metrics?.activeBidsCount || 0}</div>
          <span className="text-[10px] text-amber-600 font-bold">In Auction Rooms</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Outbid Alerts</span>
          <div className="text-2xl font-black text-rose-600">{metrics?.outbidCount || 0}</div>
          <span className="text-[10px] text-rose-600 font-bold">Action Recommended</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Won Auctions</span>
          <div className="text-2xl font-black text-emerald-700">{metrics?.wonBidsCount || 0}</div>
          <span className="text-[10px] text-emerald-600 font-bold">Accepted by Farmer</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Total Purchases</span>
          <div className="text-2xl font-black text-slate-900">
            ₹{metrics?.totalPurchasesAmount?.toLocaleString('en-IN') || 0}
          </div>
          <span className="text-[10px] text-slate-500">{metrics?.ordersCount || 0} Completed Orders</span>
        </div>
      </div>

      {/* Matched Produce Recommendations for Buyer */}
      {matchedProduce.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Produce Matched to Your Buying Preferences
                </h3>
                <p className="text-xs text-slate-500">
                  Curated wholesale lots meeting your category, quality, and location parameters.
                </p>
              </div>
            </div>
            <Link to="/marketplace" className="text-xs font-bold text-amber-600 hover:underline">
              View All Produce →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {matchedProduce.map((p) => (
              <div
                key={p._id}
                className="bg-slate-50 rounded-2xl p-4 border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <img
                    src={
                      p.images?.[0] ||
                      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80'
                    }
                    alt={p.title}
                    className="w-full h-32 rounded-xl object-cover"
                  />
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full inline-block">
                    {p.qualityGrade || 'Grade A'}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{p.title}</h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {p.location?.district}, {p.location?.state}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">Reserve Price</span>
                    <span className="font-black text-slate-900 text-sm">₹{p.minBidPrice}/{p.unit}</span>
                  </div>
                  <Link
                    to={`/marketplace/${p._id}`}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-sm"
                  >
                    Bid Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Live Bids & Pending Payment Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Buyer Bids (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <Gavel className="w-5 h-5 text-amber-600" />
              Your Live & Active Bids
            </h3>
            <Link to="/buyer/bids" className="text-xs font-bold text-amber-600 hover:underline">
              View All Bids →
            </Link>
          </div>

          {recentBids.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 space-y-2">
              <p>You haven't placed any bids yet.</p>
              <Link to="/marketplace" className="inline-block text-amber-600 font-bold underline">
                Browse Marketplace Produce Lots
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentBids.map((bid) => {
                const isWinning = bid.status === 'WINNING';
                const isOutbid = bid.status === 'OUTBID';
                const isAccepted = bid.status === 'ACCEPTED';

                return (
                  <div
                    key={bid._id}
                    className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 flex-wrap ${
                      isWinning
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : isOutbid
                        ? 'bg-rose-50/50 border-rose-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{bid.productId?.title}</h4>
                      <p className="text-xs text-slate-500">
                        Lot: {bid.productId?.quantity} {bid.productId?.unit} • Your Bid:{' '}
                        <strong className="text-slate-900 font-bold">
                          ₹{bid.bidAmount}/{bid.productId?.unit}
                        </strong>
                      </p>
                      <span className="text-[10px] text-slate-400">
                        Placed: {new Date(bid.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          isWinning
                            ? 'bg-emerald-200 text-emerald-900'
                            : isOutbid
                            ? 'bg-rose-200 text-rose-900'
                            : isAccepted
                            ? 'bg-teal-200 text-teal-900'
                            : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {isWinning ? 'LEADING' : isOutbid ? 'OUTBID' : isAccepted ? 'BID ACCEPTED' : bid.status}
                      </span>

                      <Link
                        to={`/marketplace/${bid.productId?._id}`}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs ${
                          isOutbid
                            ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {isOutbid ? 'Raise Bid →' : 'View Lot'}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Orders & Payments (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-600" />
              Produce Orders & Escrow
            </h3>
            <Link to="/buyer/orders" className="text-xs font-bold text-amber-600 hover:underline">
              All Orders →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">No active orders.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((ord) => {
                const needsPayment = ord.paymentStatus === 'PENDING_PAYMENT';
                return (
                  <div
                    key={ord._id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-slate-800">#{ord.orderNumber}</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                          needsPayment ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {ord.paymentStatus}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-slate-600">
                      <span>{ord.productId?.title}</span>
                      <span className="font-black text-slate-900 text-sm">
                        ₹{ord.finalAmount?.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500">Farmer: {ord.farmerId?.name}</span>
                      {needsPayment ? (
                        <button
                          onClick={() => setPayingOrder(ord)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Pay Now
                        </button>
                      ) : (
                        <Link
                          to="/buyer/orders"
                          className="text-xs font-bold text-emerald-700 hover:underline"
                        >
                          Track Delivery →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sandbox Payment Modal */}
      {payingOrder && (
        <SandboxPaymentModal
          order={payingOrder}
          isOpen={!!payingOrder}
          onClose={() => setPayingOrder(null)}
          onSuccess={() => {
            fetchDashboard();
          }}
        />
      )}
    </div>
  );
};

export default BuyerDashboard;
