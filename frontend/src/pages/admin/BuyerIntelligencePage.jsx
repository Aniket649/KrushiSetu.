import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Building,
  RefreshCw,
  Search,
  Star,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import api from '../../services/api';
import TrustScoreBadge from '../../components/TrustScoreBadge';

const BuyerIntelligencePage = () => {
  const [data, setData] = useState({ summary: {}, buyers: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchBuyerIntelligence = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/buyer-intelligence');
      if (res.success) {
        setData(res.data || { summary: {}, buyers: [] });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuyerIntelligence();
  }, []);

  const buyers = data.buyers || [];
  const filtered = buyers.filter(
    (b) =>
      b.businessName?.toLowerCase().includes(search.toLowerCase()) ||
      b.buyerName?.toLowerCase().includes(search.toLowerCase()) ||
      b.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            Buyer Intelligence & Multi-Factor Reliability Index
          </h1>
          <p className="text-xs text-slate-500">
            Comprehensive profiling of candidate buyers: settlement timeliness, freight proximity, fulfillment history, and risk scores.
          </p>
        </div>

        <button
          onClick={fetchBuyerIntelligence}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Intelligence</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Tracked Buyers</span>
          <div className="text-2xl font-black text-slate-900">{data.summary?.totalBuyers || buyers.length}</div>
          <span className="text-[10px] text-slate-400">Wholesale Entities</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-emerald-700 font-semibold">Average Platform Trust</span>
          <div className="text-2xl font-black text-emerald-700">{data.summary?.avgTrustScore || 88}/100</div>
          <span className="text-[10px] text-emerald-600 font-bold">Verified Direct Sourcing</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-blue-700 font-semibold">Average Settlement Promptness</span>
          <div className="text-2xl font-black text-blue-700">{data.summary?.avgPaymentReliability || 94}%</div>
          <span className="text-[10px] text-blue-600 font-bold">On-Time Escrow Clearances</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-rose-600 font-semibold">Flagged High-Risk Buyers</span>
          <div className="text-2xl font-black text-rose-600">{data.summary?.highRiskBuyersCount || 0}</div>
          <span className="text-[10px] text-rose-700 font-bold">Requires Escalation</span>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search business name, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Buyer Cards Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Evaluating buyer intelligence indices...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
          No buyer intelligence records found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-amber-400 transition-all"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-base text-slate-900">{b.businessName}</h3>
                  <p className="text-xs text-slate-500">Contact: <strong>{b.buyerName}</strong> • {b.location}</p>
                </div>

                <span
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                    b.riskLevel === 'LOW'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : b.riskLevel === 'HIGH'
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : 'bg-amber-50 text-amber-800 border-amber-300'
                  }`}
                >
                  RISK: {b.riskLevel}
                </span>
              </div>

              {/* Multi-Factor Radar Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Trust Score</span>
                  <strong className="text-sm text-slate-900">{b.trustScore}/100</strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Payment Rel.</span>
                  <strong className="text-sm text-emerald-700">{b.paymentReliability}%</strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Delivery Rel.</span>
                  <strong className="text-sm text-blue-700">{b.deliveryReliability}%</strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Rating</span>
                  <strong className="text-sm text-amber-600 flex items-center justify-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {b.rating}/5
                  </strong>
                </div>
              </div>

              {/* Progress Bars for Breakdown */}
              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 font-semibold mb-1">
                    <span>Payment Reliability Track Record</span>
                    <span className="font-bold text-emerald-700">{b.paymentReliability}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${b.paymentReliability}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 font-semibold mb-1">
                    <span>Delivery / Pickup Fulfillment Compliance</span>
                    <span className="font-bold text-blue-700">{b.deliveryReliability}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${b.deliveryReliability}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span>Completed Orders: <strong>{b.completedOrders}</strong></span>
                <span>GST: <strong>{b.gstNumber}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BuyerIntelligencePage;
