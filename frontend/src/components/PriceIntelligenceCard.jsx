import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, TrendingDown, Sparkles, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PriceIntelligenceCard = ({ priceIntelligence }) => {
  const { t } = useLanguage();

  if (!priceIntelligence) return null;

  const isBullish = priceIntelligence.trend === 'BULLISH';
  const isBearish = priceIntelligence.trend === 'BEARISH';

  return (
    <div className="bg-gradient-to-br from-white to-emerald-50/40 rounded-2xl border border-emerald-200/80 p-5 shadow-card">
      <div className="flex items-center justify-between gap-2 mb-4 border-b border-emerald-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              {t('priceIntelligence')}
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                AI Mandi Analytics
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Live Mandi Price Benchmark vs KrushiSetu Direct Buyer Prices
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            isBullish
              ? 'bg-emerald-100 text-emerald-800'
              : isBearish
              ? 'bg-rose-100 text-rose-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {isBullish ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          <span>
            {priceIntelligence.trend} ({priceIntelligence.trendPercentage})
          </span>
        </div>
      </div>

      {/* Metric comparison grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[11px] text-slate-500 font-medium block">Avg KrushiSetu Rate</span>
          <span className="text-lg font-extrabold text-emerald-700">
            ₹{priceIntelligence.avgMarketRate}
            <span className="text-xs font-normal text-slate-500">/unit</span>
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[11px] text-slate-500 font-medium block">APMC Mandi Rate</span>
          <span className="text-lg font-extrabold text-slate-700">
            ₹{priceIntelligence.mandiBenchmarkRate}
            <span className="text-xs font-normal text-slate-500">/unit</span>
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[11px] text-slate-500 font-medium block">Farmer Extra Gain</span>
          <span className="text-lg font-extrabold text-teal-600">
            +₹{priceIntelligence.avgMarketRate - priceIntelligence.mandiBenchmarkRate}
            <span className="text-xs font-normal text-slate-500">/unit</span>
          </span>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-[11px] text-slate-500 font-medium block">Fair Reserve Floor</span>
          <span className="text-lg font-extrabold text-amber-600">
            ₹{priceIntelligence.recommendedMinBidPrice}
            <span className="text-xs font-normal text-slate-500">/unit</span>
          </span>
        </div>
      </div>

      {/* Recharts Price Trend History */}
      {priceIntelligence.priceTrendHistory && (
        <div className="mt-2 pt-3">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
            <span className="font-semibold text-slate-700">7-Day Real Price Comparison Trend:</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[11px]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> KrushiSetu Rate
              </span>
              <span className="flex items-center gap-1.5 text-[11px]">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> APMC Mandi Rate
              </span>
            </div>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={priceIntelligence.priceTrendHistory} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="krushiColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="mandiColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} domain={['dataMin - 5', 'dataMax + 5']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [`₹${value}`, name === 'krushiSetuAvg' ? 'KrushiSetu Direct' : 'APMC Mandi']}
                />
                <Area type="monotone" dataKey="mandiRate" stroke="#94a3b8" strokeWidth={2} fillOpacity={1} fill="url(#mandiColor)" />
                <Area type="monotone" dataKey="krushiSetuAvg" stroke="#16a34a" strokeWidth={2.5} fillOpacity={1} fill="url(#krushiColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="mt-3 p-2.5 rounded-xl bg-emerald-100/60 border border-emerald-300 text-emerald-900 text-xs flex items-center gap-2">
        <AlertCircle className="w-4 h-4 text-emerald-700 flex-shrink-0" />
        <span>
          <strong>Direct Trade Benefit:</strong> {priceIntelligence.mandiComparisonBenefit} by eliminating APMC middleman commission cuts.
        </span>
      </div>
    </div>
  );
};

export default PriceIntelligenceCard;
