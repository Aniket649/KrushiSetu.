import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  MapPin,
  Star,
  CreditCard,
  Building,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Truck,
  Package,
  Percent,
  SlidersHorizontal,
  Layers,
  X,
  Check,
  HelpCircle,
} from 'lucide-react';
import TrustScoreBadge from './TrustScoreBadge';
import { useLanguage } from '../context/LanguageContext';

const BidComparisonCard = ({
  recommendations = [],
  onSelectBid,
  isProcessing = false,
  product,
}) => {
  const { t } = useLanguage();
  const [selectedBidForAction, setSelectedBidForAction] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showMatrixModal, setShowMatrixModal] = useState(false);
  const [expandedBreakdownId, setExpandedBreakdownId] = useState(null);

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <Sparkles className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800">No Bids Placed Yet</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          When verified buyers place competitive bids on this produce lot, KrushiSetu's AI Decision Engine will automatically analyze and rank them.
        </p>
      </div>
    );
  }

  const topRec = recommendations.find((r) => r.isTopRecommendation) || recommendations[0];
  const otherBids = recommendations.filter((r) => r.bidId !== topRec?.bidId);

  const handleOpenConfirm = (bidId, rec) => {
    setSelectedBidForAction({ bidId, rec });
    setShowConfirmModal(true);
  };

  const handleConfirmAccept = () => {
    if (selectedBidForAction) {
      onSelectBid(selectedBidForAction.bidId, selectedBidForAction.rec);
      setShowConfirmModal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Decision Engine Status */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-5 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="flex items-center gap-3.5 z-10">
          <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15">
            <Sparkles className="w-7 h-7 text-amber-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/30 text-emerald-200 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                AI Buyer Decision Engine v2.0
              </span>
              <span className="text-[10px] font-bold text-emerald-300">
                7-Factor Configurable Optimization
              </span>
            </div>
            <h2 className="text-lg font-black tracking-tight text-white mt-0.5">
              Intelligent Buyer Comparison & Expected Net Value
            </h2>
            <p className="text-xs text-emerald-100/80">
              Evaluates bid price, buyer trust, payment reliability, freight costs, and risk adjustment. You retain 100% final choice.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 z-10 w-full md:w-auto justify-end">
          <button
            onClick={() => setShowMatrixModal(true)}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/20 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 backdrop-blur-md shadow-sm"
          >
            <Layers className="w-4 h-4 text-amber-300" />
            <span>Compare All Buyers</span>
          </button>
        </div>
      </div>

      {/* Hero Card: TOP RECOMMENDED BUYER */}
      {topRec && (
        <div className="bg-gradient-to-br from-emerald-500/10 via-white to-teal-500/5 rounded-3xl border-2 border-emerald-500 shadow-xl p-6 sm:p-7 relative space-y-6">
          {/* Top Floating Badge */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-black px-4 py-1.5 rounded-full shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>RECOMMENDED BUYER — HIGHEST EXPECTED TAKE-HOME VALUE</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-200">
              <span>Decision Score:</span>
              <span className="text-sm font-black text-emerald-700">{topRec.decisionScore}/100</span>
            </div>
          </div>

          {/* Core Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Buyer Profile (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-emerald-600/30 flex-shrink-0">
                  {topRec.trader?.name?.charAt(0) || 'B'}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-black text-slate-900">
                      {topRec.trader?.businessName || topRec.trader?.name}
                    </h3>
                    <TrustScoreBadge score={topRec.trader?.trustScore} size="sm" />
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {topRec.trader?.businessType || 'Wholesaler'}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {topRec.trader?.location || `${topRec.trader?.district}, ${topRec.trader?.state}`}
                    </span>
                    <span className="flex items-center gap-1 text-amber-600 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {topRec.trader?.rating?.toFixed(1) || '4.8'} / 5.0
                    </span>
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                      {topRec.trader?.paymentReliability}% On-Time Payment
                    </span>
                  </div>
                </div>
              </div>

              {/* Explainable AI Comparison Summary */}
              {topRec.comparisonVsHighestBid && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-medium text-emerald-950 leading-relaxed">
                  <div className="font-extrabold text-emerald-900 flex items-center gap-1.5 mb-1">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Why is this buyer recommended over higher nominal bids?</span>
                  </div>
                  <p>{topRec.comparisonVsHighestBid}</p>
                </div>
              )}

              {/* Rationale Bullet Checklist */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Key Decision Factors:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {topRec.reasons?.map((reason, rIdx) => (
                    <div key={rIdx} className="flex items-start gap-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span className="font-medium text-[11px]">{reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Pricing & Expected Net Value Box (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-300 p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-baseline border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    Offered Bid Price
                  </span>
                  <div className="text-2xl font-black text-slate-900">
                    ₹{topRec.bidAmount}
                    <span className="text-xs font-normal text-slate-500 ml-1">/{product?.unit || 'KG'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    Nominal Gross Value
                  </span>
                  <span className="text-base font-extrabold text-slate-800">
                    ₹{topRec.profitBreakdown?.grossSaleValue?.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Waterfall Calculation Cards */}
              <div className="space-y-2 text-xs">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 block">
                  Expected Net Value Waterfall:
                </span>
                <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 border border-slate-200">
                  <div className="flex justify-between text-slate-600">
                    <span>Selling Value ({product?.quantity} {product?.unit} @ ₹{topRec.bidAmount}):</span>
                    <span className="font-bold text-slate-900">₹{topRec.profitBreakdown?.grossSaleValue?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span className="flex items-center gap-1">
                      <Truck className="w-3 h-3" /> Freight ({topRec.trader?.distanceKm || 35} km):
                    </span>
                    <span className="font-bold">-₹{topRec.profitBreakdown?.transportCost?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span className="flex items-center gap-1">
                      <Package className="w-3 h-3" /> Packaging:
                    </span>
                    <span className="font-bold">-₹{topRec.profitBreakdown?.packagingCost?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span className="flex items-center gap-1">
                      <Percent className="w-3 h-3" /> Platform Fee (1.5%):
                    </span>
                    <span className="font-bold">-₹{topRec.profitBreakdown?.platformFee?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Risk Adjustment:
                    </span>
                    <span className="font-bold">-₹{topRec.profitBreakdown?.riskCost?.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="border-t border-slate-300 pt-2 flex justify-between items-center text-emerald-800 font-black">
                    <span className="text-xs uppercase tracking-wide">Expected Net to Bank:</span>
                    <span className="text-lg font-black text-emerald-700">
                      ₹{topRec.expectedNetValue?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons for Top Recommendation */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => handleOpenConfirm(topRec.bidId, topRec)}
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Accept Recommended Buyer & Create Order</span>
                </button>
              </div>
            </div>
          </div>

          {/* 7-Factor Score Breakdown Bar Module */}
          <div className="border-t border-emerald-200/80 pt-4">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">
              7-Factor Transparent Multi-Score Breakdown (Score: {topRec.decisionScore}/100)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-[10px]">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Price (30%)</span>
                  <span className="text-emerald-700">{topRec.scoreBreakdown?.priceScore}/30</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${(topRec.scoreBreakdown?.priceScore / 30) * 100}%` }}></div>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Trust (20%)</span>
                  <span className="text-teal-700">{topRec.scoreBreakdown?.trustScore}/20</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-teal-600 h-full rounded-full" style={{ width: `${(topRec.scoreBreakdown?.trustScore / 20) * 100}%` }}></div>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Payment (15%)</span>
                  <span className="text-amber-700">{topRec.scoreBreakdown?.paymentReliability}/15</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-amber-600 h-full rounded-full" style={{ width: `${(topRec.scoreBreakdown?.paymentReliability / 15) * 100}%` }}></div>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Delivery (10%)</span>
                  <span className="text-blue-700">{topRec.scoreBreakdown?.deliveryReliability}/10</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: `${(topRec.scoreBreakdown?.deliveryReliability / 10) * 100}%` }}></div>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Rating (10%)</span>
                  <span className="text-purple-700">{topRec.scoreBreakdown?.ratingScore}/10</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-purple-600 h-full rounded-full" style={{ width: `${(topRec.scoreBreakdown?.ratingScore / 10) * 100}%` }}></div>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Proximity (10%)</span>
                  <span className="text-indigo-700">{topRec.scoreBreakdown?.proximityScore}/10</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${(topRec.scoreBreakdown?.proximityScore / 10) * 100}%` }}></div>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Risk (5%)</span>
                  <span className="text-emerald-700">{topRec.scoreBreakdown?.riskAdjustment}/5</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${(topRec.scoreBreakdown?.riskAdjustment / 5) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Other Candidate Bids (Farmer Choice) */}
      {otherBids.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
              Other Candidate Bids ({otherBids.length})
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              You can choose any buyer below if you prefer
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {otherBids.map((rec) => {
              const isExpanded = expandedBreakdownId === rec.bidId;

              return (
                <div
                  key={rec.bidId}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Buyer Identity */}
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-black text-base flex items-center justify-center flex-shrink-0">
                        {rec.trader?.name?.charAt(0) || 'B'}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-slate-900 text-sm">
                            {rec.trader?.businessName || rec.trader?.name}
                          </h4>
                          <TrustScoreBadge score={rec.trader?.trustScore} size="sm" />
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                            {rec.trader?.businessType || 'Wholesaler'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {rec.trader?.location || `${rec.trader?.district}, ${rec.trader?.state}`} ({rec.trader?.distanceKm || 150} km)
                          </span>
                          <span className="flex items-center gap-1 text-amber-600 font-bold">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {rec.trader?.rating?.toFixed(1) || '4.5'}
                          </span>
                          <span className="text-emerald-700 font-medium">
                            {rec.trader?.paymentReliability}% Payment Rel.
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Financial Summary & Accept */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Offered Bid</span>
                        <div className="text-lg font-black text-slate-900">
                          ₹{rec.bidAmount}
                          <span className="text-xs font-normal text-slate-500 ml-1">/{product?.unit}</span>
                        </div>
                        <span className="text-[11px] text-emerald-700 font-bold block">
                          Net: ₹{rec.expectedNetValue?.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setExpandedBreakdownId(isExpanded ? null : rec.bidId)}
                          className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-all"
                          title="View Score & Net Breakdown"
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenConfirm(rec.bidId, rec)}
                          disabled={isProcessing}
                          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5"
                        >
                          <span>Choose This Buyer</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Breakdown Drawer */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                            Net Realization Breakdown
                          </span>
                          <div className="space-y-1 text-[11px] text-slate-700">
                            <div className="flex justify-between">
                              <span>Gross Value:</span>
                              <span className="font-bold">₹{rec.profitBreakdown?.grossSaleValue?.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-rose-600">
                              <span>- Freight ({rec.trader?.distanceKm} km):</span>
                              <span>-₹{rec.profitBreakdown?.transportCost?.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-rose-600">
                              <span>- Packaging & Fee (1.5%):</span>
                              <span>-₹{((rec.profitBreakdown?.packagingCost || 0) + (rec.profitBreakdown?.platformFee || 0)).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-rose-600">
                              <span>- Risk Adjustment:</span>
                              <span>-₹{rec.profitBreakdown?.riskCost?.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="border-t border-slate-300 pt-1 flex justify-between font-black text-emerald-800">
                              <span>Expected Net:</span>
                              <span>₹{rec.expectedNetValue?.toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1">
                            Multi-Factor Match Score ({rec.decisionScore}/100)
                          </span>
                          <div className="space-y-1 text-[11px] text-slate-700">
                            <div className="flex justify-between">
                              <span>Price Score (30%):</span>
                              <span className="font-bold">{rec.scoreBreakdown?.priceScore}/30</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Trust & Payment (35%):</span>
                              <span className="font-bold">{((rec.scoreBreakdown?.trustScore || 0) + (rec.scoreBreakdown?.paymentReliability || 0)).toFixed(1)}/35</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Delivery & Rating (20%):</span>
                              <span className="font-bold">{((rec.scoreBreakdown?.deliveryReliability || 0) + (rec.scoreBreakdown?.ratingScore || 0)).toFixed(1)}/20</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Proximity & Risk (15%):</span>
                              <span className="font-bold">{((rec.scoreBreakdown?.proximityScore || 0) + (rec.scoreBreakdown?.riskAdjustment || 0)).toFixed(1)}/15</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Confirmation Modal Before Creating Order */}
      {showConfirmModal && selectedBidForAction && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="font-black text-base text-slate-900">Confirm Buyer Selection</h3>
              </div>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <p>
                You are about to accept the bid from <strong>{selectedBidForAction.rec.trader?.businessName || selectedBidForAction.rec.trader?.name}</strong>.
              </p>

              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Selected Bid Rate:</span>
                  <span className="font-black text-slate-900">₹{selectedBidForAction.rec.bidAmount}/{product?.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Lot Quantity:</span>
                  <span className="font-bold text-slate-800">{product?.quantity} {product?.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Gross Sale Value:</span>
                  <span className="font-black text-slate-900">₹{selectedBidForAction.rec.profitBreakdown?.grossSaleValue?.toLocaleString('en-IN')}</span>
                </div>
                <div className="border-t border-emerald-200 pt-1.5 flex justify-between font-black text-emerald-800">
                  <span>Expected Net Take-Home:</span>
                  <span className="text-sm">₹{selectedBidForAction.rec.expectedNetValue?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Accepting this buyer will close active bidding and generate Order <strong>#ORD-Pending</strong> with payment escrow.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAccept}
                disabled={isProcessing}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all"
              >
                {isProcessing ? 'Creating Order...' : 'Confirm & Create Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Matrix Modal */}
      {showMatrixModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-700" />
                <h3 className="font-black text-base text-slate-900">Side-by-Side Candidate Buyer Matrix</h3>
              </div>
              <button
                onClick={() => setShowMatrixModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Buyer</th>
                    <th className="py-2.5 px-3">Offered Bid</th>
                    <th className="py-2.5 px-3">Trust Score</th>
                    <th className="py-2.5 px-3">Payment Rel.</th>
                    <th className="py-2.5 px-3">Distance</th>
                    <th className="py-2.5 px-3">Expected Net</th>
                    <th className="py-2.5 px-3">Decision Score</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recommendations.map((rec) => (
                    <tr
                      key={rec.bidId}
                      className={rec.isTopRecommendation ? 'bg-emerald-50/70 font-semibold' : 'hover:bg-slate-50'}
                    >
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">
                          {rec.trader?.businessName || rec.trader?.name}
                        </div>
                        {rec.isTopRecommendation && (
                          <span className="text-[10px] text-emerald-700 font-bold">★ Top Pick</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        ₹{rec.bidAmount}/{product?.unit}
                      </td>
                      <td className="py-3 px-3">
                        <TrustScoreBadge score={rec.trader?.trustScore} size="sm" />
                      </td>
                      <td className="py-3 px-3 font-semibold text-emerald-700">
                        {rec.trader?.paymentReliability}%
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {rec.trader?.distanceKm || 35} km
                      </td>
                      <td className="py-3 px-3 font-black text-emerald-800">
                        ₹{rec.expectedNetValue?.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 font-black text-slate-900">
                        {rec.decisionScore}/100
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => {
                            setShowMatrixModal(false);
                            handleOpenConfirm(rec.bidId, rec);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            rec.isTopRecommendation
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowMatrixModal(false)}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50"
              >
                Close Comparison
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BidComparisonCard;
