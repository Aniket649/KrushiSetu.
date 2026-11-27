import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  IndianRupee,
  ShieldCheck,
  Truck,
  ArrowRight,
  Info,
} from 'lucide-react';
import api from '../../services/api';

const BuyerDecisionAuditPage = () => {
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAudits = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/recommendations');
      if (res.success) {
        setAudits(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Cpu className="w-6 h-6 text-emerald-600" />
            Buyer Decision Engine — Algorithmic Recommendation Audits
          </h1>
          <p className="text-xs text-slate-500">
            Audit why the AI engine recommended specific buyers over nominal highest bidders (transport freight, payment reliability, and risk adjustment).
          </p>
        </div>

        <button
          onClick={fetchAudits}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Audits</span>
        </button>
      </div>

      {/* Core Principle Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 p-6 rounded-3xl text-white border border-emerald-800/40 shadow-lg space-y-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 bg-emerald-500/20 px-3 py-0.5 rounded-full border border-emerald-500/30">
          Core SIH Problem Solving Paradigm
        </span>
        <h2 className="text-xl font-black">"HIGHEST BID ≠ BEST BUYER"</h2>
        <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
          Middlemen exploit nominal bidding differences while imposing delayed payments and high freight deductions. KrushiSetu evaluates 7 transparent dimensions: Bid Offer (30%), Trust (20%), Payment History (15%), Delivery (10%), Proximity (10%), Ratings (10%), Risk Penalty (5%).
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Auditing recommendation decisions from live auctions...</p>
        </div>
      ) : audits.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
          No completed auctions with candidate bids recorded for audit.
        </div>
      ) : (
        <div className="space-y-4">
          {audits.map((a) => (
            <div
              key={a.productId}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5 hover:border-emerald-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                    {a.category}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">{a.cropTitle}</h3>
                  <p className="text-xs text-slate-500">
                    Farmer: <strong>{a.farmer?.name}</strong> • Lot Size: {a.quantity?.toLocaleString('en-IN')} {a.unit}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Farmer Selection</span>
                  <span className="text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-xl inline-block mt-0.5">
                    {a.selectedWinner || a.recommendedBuyer?.name || 'In Progress'}
                  </span>
                </div>
              </div>

              {/* Comparison Grid: Highest Bidder vs Recommended Buyer */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nominal Top Bidder */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase text-slate-500">Nominal Highest Bidder</span>
                    <strong className="text-amber-700 font-black text-sm">₹{a.highestBidder?.bidAmount}/{a.unit}</strong>
                  </div>
                  <h4 className="font-bold text-slate-900">{a.highestBidder?.name}</h4>
                  <div className="text-slate-600">
                    Gross Lot Value: <strong>₹{(a.highestBidder?.totalBidAmount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <p className="text-[11px] text-slate-500 italic">
                    Highest face-value offer, but may involve higher distance freight or lower reliability.
                  </p>
                </div>

                {/* AI Recommended Buyer */}
                <div className="p-4 rounded-2xl border border-emerald-300 bg-emerald-50/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase text-emerald-800 bg-emerald-200/80 px-2 py-0.5 rounded-full">
                      AI OPTIMAL RECOMMENDATION
                    </span>
                    <strong className="text-emerald-800 font-black text-sm">₹{a.recommendedBuyer?.bidAmount}/{a.unit}</strong>
                  </div>
                  <h4 className="font-bold text-slate-900">{a.recommendedBuyer?.name}</h4>
                  <div className="flex items-center gap-3 text-slate-700 font-mono text-[11px]">
                    <span>Decision Score: <strong className="text-emerald-700">{a.recommendedBuyer?.decisionScore}/100</strong></span>
                    <span>•</span>
                    <span>Net Realization: <strong className="text-emerald-700">₹{a.recommendedBuyer?.expectedNetValue?.toLocaleString('en-IN')}</strong></span>
                  </div>

                  {/* Recommendation Reasons */}
                  <div className="pt-2 border-t border-emerald-200/60 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-900 block uppercase">Algorithmic Rationale:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-emerald-800">
                      {a.recommendedBuyer?.reasons?.map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Explanatory Comparison Note */}
              {a.comparisonNote && (
                <div className="p-3.5 bg-slate-900 text-white rounded-2xl text-xs flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <p className="text-slate-200 leading-relaxed">{a.comparisonNote}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BuyerDecisionAuditPage;
