import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import {
  Store,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Sparkles,
  MapPin,
  TrendingUp,
  Filter,
  CheckCircle2,
} from 'lucide-react';

const CATEGORIES = ['All', 'Vegetables', 'Grains', 'Pulses', 'Spices'];
const STATES = ['All', 'Maharashtra', 'Delhi', 'Punjab', 'Gujarat', 'Andhra Pradesh', 'Karnataka'];

const MandiRatesPage = () => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedState, setSelectedState] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [mandiData, setMandiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchRates = async () => {
    setLoading(true);
    try {
      const res = await api.get(
        `/advisory/mandi-rates?category=${selectedCategory}&state=${selectedState}&search=${encodeURIComponent(searchTerm)}`
      );
      setMandiData(res.data.mandis || []);
      setLastUpdated(new Date(res.data.lastUpdated));
    } catch (error) {
      console.error('Failed to fetch mandi rates:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, [selectedCategory, selectedState, searchTerm]);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-800/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30 mb-3 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Real-Time APMC Mandi Aggregator & Arbitrage Radar</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Live Mandi Rates & Farm-Gate Arbitrage
            </h1>
            <p className="mt-2 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Track live market arrivals and modal prices across major APMC Mandis in India. See real-time price arbitrage comparison and sell directly to verified buyers on KrushiSetu.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-md">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider block">Verified Mandis</span>
              <span className="text-xl font-extrabold text-white">50+ APMC Feeds</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-6">
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Mandi, crop name, or district..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* State Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mandi Rate Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {mandiData.map((mandi) => (
            <div
              key={mandi.id}
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all space-y-4 relative group"
            >
              {/* Header: Mandi & Crop Name */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {mandi.category}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1.5 group-hover:text-emerald-700 transition-colors">
                    {mandi.cropName}
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{mandi.mandiName} ({mandi.district}, {mandi.state})</span>
                  </p>
                </div>

                <span className="flex items-center text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-1 rounded-xl">
                  <ArrowUpRight className="w-4 h-4 text-emerald-600" />
                  <span>{mandi.dailyChangePct}</span>
                </span>
              </div>

              {/* Modal Price & Arrival Metrics */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">APMC Modal Rate</span>
                  <p className="text-lg font-black text-slate-800">₹{mandi.modalRate} <span className="text-xs font-semibold text-slate-500">/Qtl</span></p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Daily Arrivals</span>
                  <p className="text-lg font-black text-slate-800">{mandi.arrivalsTonnes} <span className="text-xs font-semibold text-slate-500">MT</span></p>
                </div>
              </div>

              {/* Price Band & Direct KrushiSetu Arbitrage */}
              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-xs font-medium text-slate-500">
                  <span>Range: ₹{mandi.minRate} - ₹{mandi.maxRate}/Qtl</span>
                  <span className="text-slate-400">Direct Farm-Gate</span>
                </div>

                {/* Direct KrushiSetu Rate Box */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-3.5 text-white flex items-center justify-between shadow-xs">
                  <div>
                    <span className="text-[10px] uppercase font-extrabold text-emerald-100 block">KrushiSetu Direct Rate</span>
                    <p className="text-base font-black">₹{mandi.krushiSetuDirectRate} / Quintal</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-emerald-100 block">Farmer Extra Gain</span>
                    <span className="text-xs font-black bg-white/20 px-2 py-0.5 rounded-lg inline-block">
                      {mandi.netAdvantageINR}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MandiRatesPage;
