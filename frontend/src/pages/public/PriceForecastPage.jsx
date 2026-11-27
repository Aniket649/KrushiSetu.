import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import {
  TrendingUp,
  Calendar,
  IndianRupee,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Calculator,
  Store,
  Clock,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

const CROPS = ['Tomato', 'Onion', 'Wheat', 'Potato', 'Basmati Rice', 'Cotton', 'Soybean'];
const MANDIS = [
  'Lasalgaon APMC (Nashik)',
  'Azadpur APMC (Delhi)',
  'Vashi APMC (Navi Mumbai)',
  'Khanna Grain Market (Punjab)',
  'Kolar APMC (Karnataka)',
  'Gondal APMC (Gujarat)',
  'Guntur APMC (Andhra Pradesh)',
];

const PriceForecastPage = () => {
  const { t } = useLanguage();
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedMandi, setSelectedMandi] = useState(MANDIS[0]);
  const [forecastDays, setForecastDays] = useState(30);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Profit Calculator State
  const [farmAcres, setFarmAcres] = useState(3);
  const [yieldQuintalsPerAcre, setYieldQuintalsPerAcre] = useState(40);

  const fetchForecast = async (crop = selectedCrop, mandi = selectedMandi, days = forecastDays) => {
    setLoading(true);
    try {
      const res = await api.get(`/advisory/price-forecast?crop=${encodeURIComponent(crop)}&mandi=${encodeURIComponent(mandi)}&days=${days}`);
      setForecastData(res.data);
    } catch (error) {
      console.error('Failed to fetch forecast:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast(selectedCrop, selectedMandi, forecastDays);
  }, [selectedCrop, selectedMandi, forecastDays]);

  // Total produce in quintals
  const totalProduceQuintals = farmAcres * yieldQuintalsPerAcre;
  const currentDirectPrice = forecastData?.currentPriceINRPerQuintal || 2800;
  const mandiRate = Math.round(currentDirectPrice * 0.91);
  const totalKrushiSetuRevenue = totalProduceQuintals * currentDirectPrice;
  const totalMandiRevenue = totalProduceQuintals * mandiRate;
  const netKrushiSetuBonus = totalKrushiSetuRevenue - totalMandiRevenue;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30 mb-3 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Time-Series Stochastic Price Projection Engine</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              AI Crop Price Predictor & Mandi Trends
            </h1>
            <p className="mt-2 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Leverage machine learning forecasting factoring seasonality, arrivals volume, historical APMC spreads, and festival demand to time your harvest and maximize profit realization.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-md">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider block">Average Realization</span>
              <span className="text-xl font-extrabold text-white">+8.5% to +14% Higher</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-6">
        {/* Controls Bar */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Crop Selector */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Select Crop</label>
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CROPS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Mandi Selector */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Benchmark APMC Mandi</label>
              <select
                value={selectedMandi}
                onChange={(e) => setSelectedMandi(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {MANDIS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Horizon Filter */}
            <div>
              <label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Forecast Horizon</label>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setForecastDays(15)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    forecastDays === 15 ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  15 Days
                </button>
                <button
                  onClick={() => setForecastDays(30)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    forecastDays === 30 ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  30 Days
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold tracking-wide uppercase flex items-center gap-1.5 ${
                forecastData?.overallTrend === 'BULLISH'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              {forecastData?.overallTrend === 'BULLISH' ? <ArrowUpRight className="w-4 h-4 text-emerald-600" /> : <ArrowDownRight className="w-4 h-4 text-amber-600" />}
              <span>{forecastData?.overallTrend || 'BULLISH'} MARKET TREND</span>
            </span>
          </div>
        </div>

        {/* Strategic Sell Advisory Banner */}
        {forecastData && (
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-6 text-white shadow-md shadow-emerald-600/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="bg-white/20 text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                  Smart Harvest & Sell Advisory
                </span>
                <span className="text-xs text-emerald-100 font-semibold">Peak Projected: ₹{forecastData.peakProjectedPriceINR}/Qtl ({forecastData.peakDate})</span>
              </div>
              <h3 className="text-xl font-black">{forecastData.recommendationText}</h3>
            </div>
            <div className="shrink-0 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20 text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-200 block">Optimal Sell Window</span>
              <span className="text-lg font-black text-white">{forecastData.peakDate}</span>
            </div>
          </div>
        )}

        {/* Forecast Chart & KPI Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Forecast Chart */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  <span>30-Day Mandi Price Projection Curve (₹ / Quintal)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Dual-band confidence interval with APMC Mandi benchmark comparison
                </p>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                ±7% Error Margin
              </span>
            </div>

            {/* Recharts Canvas */}
            <div className="h-80 w-full pt-4">
              {forecastData?.forecastSeries && (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={forecastData.forecastSeries} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="dateFormatted" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '16px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                      }}
                      formatter={(val, name) => [`₹${val}/Qtl`, name === 'predictedPrice' ? 'KrushiSetu Direct' : name === 'apmcMandiEstimated' ? 'APMC Mandi Rate' : name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Area
                      type="monotone"
                      dataKey="maxPriceBand"
                      fill="#10b981"
                      fillOpacity={0.08}
                      stroke="none"
                      name="Confidence Range (Upper)"
                    />
                    <Line
                      type="monotone"
                      dataKey="predictedPrice"
                      stroke="#059669"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#059669', strokeWidth: 2, stroke: '#fff' }}
                      name="predictedPrice"
                    />
                    <Line
                      type="monotone"
                      dataKey="apmcMandiEstimated"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ r: 3, fill: '#f59e0b' }}
                      name="apmcMandiEstimated"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Drivers & Analyzed Market Factors */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {forecastData?.factorsAnalyzed.map((fac, idx) => (
                <div key={idx} className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">{fac.name}</span>
                  <p className="text-xs font-extrabold text-slate-800 mt-0.5">{fac.impact}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Profit Arbitrage Calculator */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">Farm Profit Arbitrage Calculator</h3>
                  <p className="text-[11px] text-slate-400">Compare KrushiSetu direct vs APMC Mandi</p>
                </div>
              </div>

              {/* Slider Inputs */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Farm Landholding:</span>
                    <span className="text-emerald-700 font-extrabold">{farmAcres} Acres</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="25"
                    value={farmAcres}
                    onChange={(e) => setFarmAcres(parseInt(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Expected Yield / Acre:</span>
                    <span className="text-emerald-700 font-extrabold">{yieldQuintalsPerAcre} Quintals</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="150"
                    step="5"
                    value={yieldQuintalsPerAcre}
                    onChange={(e) => setYieldQuintalsPerAcre(parseInt(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Realization Comparison Cards */}
              <div className="space-y-2.5 pt-2">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">APMC Mandi Earnings</span>
                    <span className="text-xs text-slate-400">@ ₹{mandiRate}/Qtl</span>
                  </div>
                  <p className="text-sm font-bold text-slate-700">₹{totalMandiRevenue.toLocaleString('en-IN')}</p>
                </div>

                <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3.5 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase block">KrushiSetu Direct</span>
                    <span className="text-xs text-emerald-600 font-semibold">@ ₹{currentDirectPrice}/Qtl</span>
                  </div>
                  <p className="text-base font-black text-emerald-700">₹{totalKrushiSetuRevenue.toLocaleString('en-IN')}</p>
                </div>

                {/* Extra Profit Highlight */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-4 text-white text-center space-y-0.5 shadow-md shadow-emerald-600/20">
                  <span className="text-[10px] uppercase font-bold text-emerald-100">Estimated Additional Earnings</span>
                  <p className="text-2xl font-black">+₹{netKrushiSetuBonus.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-emerald-100 font-medium">Zero middlemen brokerage deducted!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceForecastPage;
