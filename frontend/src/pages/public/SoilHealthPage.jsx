import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import {
  FlaskConical,
  Sprout,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calculator,
  RefreshCw,
  Printer,
  ShieldCheck,
  Leaf,
  Layers,
} from 'lucide-react';

const SOIL_TYPES = [
  'Black Cotton Soil',
  'Alluvial Soil',
  'Red Soil',
  'Laterite Soil',
  'Sandy Loam',
  'Clay Loam',
];

const CROPS = ['Tomato', 'Onion', 'Wheat', 'Basmati Rice', 'Cotton', 'Sugarcane', 'Soybean', 'Grapes'];

const SoilHealthPage = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    farmerName: 'Ramesh Patil',
    district: 'Nashik',
    state: 'Maharashtra',
    soilType: 'Black Cotton Soil',
    targetCrop: 'Tomato',
    farmAreaAcres: 2,
    ph: 7.2,
    organicCarbonPercent: 0.55,
    nitrogenKgPerHa: 210,
    phosphorusKgPerHa: 16,
    potassiumKgPerHa: 190,
  });

  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/advisory/soil-recommendation', formData);
      setRecommendation(res.data);
    } catch (error) {
      console.error('Failed to calculate soil recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30 mb-3 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Digital Soil Health Card & NPK Nutrient Optimizer</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Soil Health Diagnostics & Smart Fertilizer Calculator
            </h1>
            <p className="mt-2 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Enter your soil test parameters or use standard district defaults to calculate precise N-P-K nutrient deficiencies, cost-optimized fertilizer dosages, and organic soil conditioning plans.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-md">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider block">Agronomic Engine</span>
              <span className="text-xl font-extrabold text-white">ICAR Guidelines</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form: Soil Test Inputs */}
          <div className="lg:col-span-5 space-y-5">
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-600" />
                  <span>Soil & Farm Parameters</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Input Values</span>
              </div>

              {/* Crop & Land Info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Target Crop</label>
                  <select
                    value={formData.targetCrop}
                    onChange={(e) => setFormData({ ...formData, targetCrop: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  >
                    {CROPS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Soil Texture Type</label>
                  <select
                    value={formData.soilType}
                    onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  >
                    {SOIL_TYPES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Farm Area */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Farm Area:</span>
                  <span className="text-emerald-700 font-extrabold">{formData.farmAreaAcres} Acres</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="20"
                  step="0.5"
                  value={formData.farmAreaAcres}
                  onChange={(e) => setFormData({ ...formData, farmAreaAcres: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Soil pH Slider */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Soil pH Level:</span>
                  <span className="text-emerald-700 font-extrabold">{formData.ph} ({formData.ph < 6.5 ? 'Acidic' : formData.ph > 7.5 ? 'Alkaline' : 'Optimum'})</span>
                </div>
                <input
                  type="range"
                  min="5.0"
                  max="9.0"
                  step="0.1"
                  value={formData.ph}
                  onChange={(e) => setFormData({ ...formData, ph: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* NPK Inputs */}
              <div className="space-y-2.5 pt-1">
                <span className="text-[11px] font-extrabold uppercase text-slate-400 block">
                  Nutrient Readings (kg / Hectare)
                </span>

                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <label className="text-[9px] font-extrabold uppercase text-slate-400 block">Nitrogen (N)</label>
                    <input
                      type="number"
                      value={formData.nitrogenKgPerHa}
                      onChange={(e) => setFormData({ ...formData, nitrogenKgPerHa: parseInt(e.target.value) || 0 })}
                      className="w-full bg-transparent text-xs font-black text-slate-800 focus:outline-none"
                    />
                    <span className="text-[9px] text-slate-400">kg/Ha</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <label className="text-[9px] font-extrabold uppercase text-slate-400 block">Phosphorus (P)</label>
                    <input
                      type="number"
                      value={formData.phosphorusKgPerHa}
                      onChange={(e) => setFormData({ ...formData, phosphorusKgPerHa: parseInt(e.target.value) || 0 })}
                      className="w-full bg-transparent text-xs font-black text-slate-800 focus:outline-none"
                    />
                    <span className="text-[9px] text-slate-400">kg/Ha</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <label className="text-[9px] font-extrabold uppercase text-slate-400 block">Potassium (K)</label>
                    <input
                      type="number"
                      value={formData.potassiumKgPerHa}
                      onChange={(e) => setFormData({ ...formData, potassiumKgPerHa: parseInt(e.target.value) || 0 })}
                      className="w-full bg-transparent text-xs font-black text-slate-800 focus:outline-none"
                    />
                    <span className="text-[9px] text-slate-400">kg/Ha</span>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? 'Calculating NPK Balance...' : 'Generate Soil Health Card'}</span>
              </button>
            </form>
          </div>

          {/* Right Column: Soil Card & Prescription */}
          <div className="lg:col-span-7 space-y-5">
            {recommendation ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6 animate-fadeIn">
                {/* Header with Health Badge & Print */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Official Soil Diagnostic Report
                    </span>
                    <h2 className="text-xl font-black text-slate-900 mt-1">
                      {recommendation.farmerName}'s Farm Soil Health Card
                    </h2>
                    <p className="text-xs text-slate-400 font-medium">
                      {recommendation.farmLocation.district}, {recommendation.farmLocation.state} • {recommendation.farmAreaAcres} Acres for {recommendation.targetCrop}
                    </p>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="p-2.5 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                    title="Print Soil Card"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>

                {/* KPI Score Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 text-center">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-800">Overall Health Grade</span>
                    <p className="text-2xl font-black text-emerald-600">{recommendation.healthRating}</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Soil Quality Score</span>
                    <p className="text-2xl font-black text-slate-800">{recommendation.healthScore} / 100</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Total Fertilizer Cost</span>
                    <p className="text-2xl font-black text-slate-800">₹{recommendation.totalEstimatedFertilizerCostINR}</p>
                  </div>
                </div>

                {/* Nutrient Status Meters */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Primary Nutrient Balance (N-P-K)
                  </h4>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block">Nitrogen (N)</span>
                      <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full inline-block mt-1 ${
                        recommendation.parameters.nitrogenStatus === 'LOW' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {recommendation.parameters.nitrogenStatus}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block">Phosphorus (P)</span>
                      <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full inline-block mt-1 ${
                        recommendation.parameters.phosphorusStatus === 'LOW' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {recommendation.parameters.phosphorusStatus}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block">Potassium (K)</span>
                      <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full inline-block mt-1 ${
                        recommendation.parameters.potassiumStatus === 'LOW' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {recommendation.parameters.potassiumStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Exact Fertilizer Dosage Prescription */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Exact Fertilizer Prescription for {recommendation.farmAreaAcres} Acres</span>
                  </h4>
                  <div className="space-y-2.5">
                    {recommendation.fertilizerRecommendations.map((fert, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className="font-extrabold text-slate-900 text-xs block">{fert.fertilizerName}</span>
                          <span className="text-[11px] text-slate-500">{fert.timing}</span>
                        </div>
                        <div className="text-left sm:text-right shrink-0">
                          <span className="text-sm font-black text-emerald-700 block">{fert.dosagePerAcreKg} kg total</span>
                          <span className="text-[10px] font-semibold text-slate-400">Est. ₹{fert.estimatedCostINR}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Organic Amendments & Rotation */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Organic Soil Conditioning & Crop Rotation
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {recommendation.organicAmendments.map((org, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{org}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <FlaskConical className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Generate Your Farm Soil Health Card</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Submit your farm parameters to get an agronomic N-P-K recommendation and downloadable soil card.
                </p>
                <button
                  onClick={() => handleSubmit()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs inline-flex items-center gap-2 shadow-md shadow-emerald-600/20"
                >
                  <span>Calculate Soil NPK Now</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoilHealthPage;
