import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  IndianRupee,
  RefreshCw,
  Search,
  Activity,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import api from '../../services/api';

const PriceIntelligencePage = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCrop, setSelectedCrop] = useState(null);

  const fetchPriceIntelligence = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/price-intelligence');
      if (res.success) {
        const list = res.data.crops || [];
        setCrops(list);
        if (list.length > 0) setSelectedCrop(list[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceIntelligence();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Marketplace Price Intelligence & Mandi Benchmarking
          </h1>
          <p className="text-xs text-slate-500">
            Compare live KrushiSetu bidding averages vs traditional APMC Mandi rates to ensure farmer price realization.
          </p>
        </div>

        <button
          onClick={fetchPriceIntelligence}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Benchmark Data</span>
        </button>
      </div>

      {/* Transparent Label Notice as per Section 14 */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 flex items-start gap-3">
        <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <div className="font-bold flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
              REAL MARKETPLACE DATA
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-black">
              AGMARKNET MANDI BENCHMARK
            </span>
          </div>
          <p className="text-blue-800 text-[11px]">
            Platform prices represent weighted winning bids from KrushiSetu live auctions. Mandi benchmarks are sourced from official Agmarknet arrivals.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Aggregating Mandi benchmark intelligence...</p>
        </div>
      ) : crops.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
          No crop pricing intelligence available.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Crop Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {crops.map((c) => (
              <button
                key={c.category}
                onClick={() => setSelectedCrop(c)}
                className={`px-4 py-2 rounded-2xl font-bold transition-all whitespace-nowrap ${
                  selectedCrop?.category === c.category
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {c.category} ({c.cropTitle})
              </button>
            ))}
          </div>

          {selectedCrop && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: KPI Cards */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                      {selectedCrop.category}
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mt-1">{selectedCrop.cropTitle}</h3>
                    <p className="text-xs text-slate-500">Live Price Intelligence Summary</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                      <span className="text-emerald-800 text-[10px] font-bold block uppercase">KrushiSetu Avg Rate</span>
                      <strong className="text-xl font-black text-emerald-800">₹{selectedCrop.avgMarketRate}/kg</strong>
                      <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">Trend: {selectedCrop.trend} ({selectedCrop.trendPercentage})</span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                      <span className="text-slate-500 text-[10px] font-bold block uppercase">Mandi Benchmark</span>
                      <strong className="text-xl font-black text-slate-800">₹{selectedCrop.mandiBenchmarkRate}/kg</strong>
                      <span className="text-[10px] text-slate-400 font-medium block mt-0.5">APMC Floor Average</span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-emerald-950 text-white rounded-2xl text-xs space-y-1">
                    <span className="text-[10px] font-bold uppercase text-emerald-400">Direct Benefit Realization</span>
                    <p className="text-slate-200 font-medium">{selectedCrop.mandiComparisonBenefit}</p>
                  </div>
                </div>
              </div>

              {/* Right Column: 7-Day Trend Chart */}
              <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-600" />
                      7-Day Price Comparison: KrushiSetu vs Mandi Benchmark
                    </h3>
                    <p className="text-[11px] text-slate-500">Real-time daily rate trajectory (₹/kg)</p>
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={selectedCrop.priceTrendHistory || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorKs" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                        formatter={(val, name) => [`₹${val}/kg`, name === 'krushiSetuAvg' ? 'KrushiSetu Direct' : 'APMC Mandi Rate']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                      <Area type="monotone" dataKey="krushiSetuAvg" name="KrushiSetu Direct (₹/kg)" stroke="#16a34a" strokeWidth={3} fillOpacity={1} fill="url(#colorKs)" />
                      <Line type="monotone" dataKey="mandiRate" name="APMC Mandi Benchmark (₹/kg)" stroke="#64748b" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PriceIntelligencePage;
