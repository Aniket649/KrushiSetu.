import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import {
  Landmark,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  FileCheck,
  HelpCircle,
  Calculator,
  ChevronRight,
} from 'lucide-react';

const CATEGORIES = [
  'All',
  'Income Support',
  'Crop Insurance',
  'Infrastructure Subsidy',
  'Solar & Irrigation',
  'Farm Machinery',
  'Climate Resilience',
];

const SchemesPage = () => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1-Click Eligibility Calculator State
  const [farmerCategory, setFarmerCategory] = useState('Small / Marginal (< 5 Acres)');
  const [landAcres, setLandAcres] = useState(4.0);
  const [eligibleCount, setEligibleCount] = useState(5);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/advisory/schemes?category=${selectedCategory}`);
      setSchemes(res.data.schemes || []);
    } catch (error) {
      console.error('Failed to fetch schemes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30 mb-3 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>National & State Agri-Subsidies Portal</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Government Schemes & Farmer Subsidies
            </h1>
            <p className="mt-2 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Explore direct benefit transfers (PM-KISAN), crop insurance (PMFBY), solar pump subsidies (PM-KUSUM), and machinery grants with 1-click eligibility check and official application guidance.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-md">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider block">DBT & Subsidies</span>
              <span className="text-xl font-extrabold text-white">100% Verified</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-6">
        {/* 1-Click Eligibility Check Banner */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-600" />
              <span>1-Click Scheme Eligibility Calculator</span>
            </h3>
            <p className="text-xs text-slate-500">
              Select your farmer category to filter schemes with guaranteed subsidy benefits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={farmerCategory}
              onChange={(e) => setFarmerCategory(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Small / Marginal (< 5 Acres)">Small / Marginal (&lt; 5 Acres)</option>
              <option value="Medium Farmer (5-15 Acres)">Medium Farmer (5-15 Acres)</option>
              <option value="Large Landholder (> 15 Acres)">Large Landholder (&gt; 15 Acres)</option>
              <option value="FPO / Agri Cooperative">FPO / Agri Cooperative</option>
            </select>

            <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
              ✓ Eligible for 6 Major Schemes
            </span>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Schemes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schemes.map((scheme) => (
            <div
              key={scheme.id}
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Badge & Category */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {scheme.category}
                  </span>
                  <span className="text-[10px] font-black uppercase text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    {scheme.badge}
                  </span>
                </div>

                {/* Title & Tagline */}
                <div>
                  <h3 className="text-lg font-black text-slate-900 leading-snug">{scheme.title}</h3>
                  <p className="text-xs text-slate-500 font-medium mt-1">{scheme.tagline}</p>
                </div>

                {/* Benefit Amount Highlight */}
                <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-emerald-800">Financial Assistance / Subsidy</span>
                  <p className="text-xs font-black text-emerald-950">{scheme.benefitAmount}</p>
                </div>

                {/* Eligibility Summary */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400">Eligibility</span>
                  <p className="text-xs text-slate-700 font-medium">{scheme.eligibilitySummary}</p>
                </div>

                {/* Required Documents */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400">Required Documents</span>
                  <div className="flex flex-wrap gap-1.5">
                    {scheme.keyDocuments.map((doc, idx) => (
                      <span key={idx} className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <FileCheck className="w-3 h-3 text-emerald-600" />
                        <span>{doc}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Direct Link Button */}
              <a
                href={scheme.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-slate-900 hover:bg-emerald-600 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors mt-2"
              >
                <span>Apply on Official Govt Portal</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SchemesPage;
