import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  MapPin,
  Gavel,
  ShieldCheck,
  TrendingUp,
  Clock,
  Sparkles,
  Award,
  Sprout,
  Store,
} from 'lucide-react';
import api from '../../services/api';
import CountdownTimer from '../../components/CountdownTimer';
import TrustScoreBadge from '../../components/TrustScoreBadge';
import AgriCropImage from '../../components/AgriCropImage';
import { useLanguage } from '../../context/LanguageContext';
import { AGRI_HERO_IMAGES } from '../../utils/cropImageUtils';

const MarketplacePage = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories] = useState([
    'All',
    'Vegetables',
    'Fruits',
    'Grains',
    'Pulses',
    'Spices',
    'Agricultural Products',
  ]);

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [sortOption, setSortOption] = useState('newest');
  const [qualityGrade, setQualityGrade] = useState('All');
  const [organicOnly, setOrganicOnly] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchTerm) params.search = searchTerm;
      if (sortOption) params.sort = sortOption;
      if (qualityGrade !== 'All') params.qualityGrade = qualityGrade;
      if (organicOnly) params.organicCertified = 'true';

      const res = await api.get('/products', { params });
      if (res.success) {
        setProducts(res.data.products || []);
      }
    } catch (err) {
      console.error('Error fetching marketplace produce:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortOption, qualityGrade, organicOnly]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner with Real Agricultural Photography Background & Dark Green Overlay */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg border border-stone-200">
        <img
          src={AGRI_HERO_IMAGES.sunriseFields}
          alt="Agricultural crop fields at sunrise"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a2718]/94 via-[#0d3420]/88 to-[#13271b]/80 mix-blend-multiply" />

        <div className="relative z-10 p-6 sm:p-10 text-white max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/70 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Direct Farmer Bidding Platform
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Agricultural Produce Marketplace
          </h1>

          <p className="text-xs sm:text-sm text-stone-200 leading-relaxed max-w-2xl">
            Browse verified crop lots listed directly by farmers across Maharashtra, Punjab, Karnataka, and Gujarat. Real-time competitive bidding and digital escrow settlement.
          </p>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 pt-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('searchPlaceholder') || 'Search crop name, variety, or district...'}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-stone-900/60 backdrop-blur-md border border-white/20 text-white placeholder:text-stone-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-500'
                : 'bg-white text-slate-700 border border-stone-200 hover:bg-[#FAF7F2]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filter & Sort Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-emerald-700" /> Filters:
          </span>

          <select
            value={qualityGrade}
            onChange={(e) => setQualityGrade(e.target.value)}
            className="p-2 rounded-lg border border-stone-200 text-xs bg-[#FAF7F2] font-semibold text-slate-800"
          >
            <option value="All">All Quality Grades</option>
            <option value="A+">Grade A+ (Premium Export)</option>
            <option value="A">Grade A (Standard Mandi)</option>
            <option value="B">Grade B (Commercial)</option>
          </select>

          <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
            <input
              type="checkbox"
              checked={organicOnly}
              onChange={(e) => setOrganicOnly(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-emerald-950 font-bold">🌿 Organic Certified Only</span>
          </label>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Sort By:</span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="p-2 rounded-lg border border-stone-200 text-xs bg-[#FAF7F2] font-bold text-slate-800"
          >
            <option value="newest">Newest Listings</option>
            <option value="highest_bid">Highest Current Bid</option>
            <option value="lowest_price">Lowest Reserve Floor</option>
            <option value="ending_soon">Ending Soon</option>
          </select>
        </div>
      </div>

      {/* Product Cards Grid with Consistent Aspect Ratio & Smart Crop Images */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-stone-200 animate-pulse space-y-3 h-96">
              <div className="bg-stone-200 h-52 rounded-xl w-full"></div>
              <div className="h-4 bg-stone-200 rounded w-3/4"></div>
              <div className="h-3 bg-stone-200 rounded w-1/2"></div>
              <div className="h-8 bg-stone-200 rounded w-full mt-4"></div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 space-y-3">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Sprout className="w-8 h-8 text-emerald-700" />
          </div>
          <h3 className="font-bold text-lg text-slate-800">No Produce Listings Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search terms or filters to browse other agricultural categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => {
            const hasBids = product.currentHighestBid > 0;
            const displayBid = hasBids ? product.currentHighestBid : product.minBidPrice;

            return (
              <div
                key={product._id}
                className="bg-white rounded-2xl border border-stone-200 hover:border-emerald-500 hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Consistent Crop Image with Badges */}
                  <div className="relative h-52 overflow-hidden bg-stone-100">
                    <AgriCropImage
                      src={product.images?.[0]}
                      title={product.title}
                      category={product.category}
                      alt={`${product.title} - KrushiSetu Crop Produce`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                      <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {product.category}
                      </span>
                      {product.qualityGrade && (
                        <span className="bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                          <Award className="w-3 h-3" /> Grade {product.qualityGrade}
                        </span>
                      )}
                      {product.organicCertified && (
                        <span className="bg-teal-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                          Organic
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 right-3">
                      <CountdownTimer targetDate={product.bidEndDate} compact={true} />
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
                        {product.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {product.variety ? `Variety: ${product.variety} • ` : ''}
                        Available: <strong className="text-slate-800">{product.quantity} {product.unit}</strong>
                      </p>
                    </div>

                    {/* Farmer Location & Trust Score */}
                    <div className="flex items-center justify-between text-xs text-slate-600 pt-1 border-t border-stone-100">
                      <span className="flex items-center gap-1 truncate max-w-[170px]">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                        {product.location?.village ? `${product.location.village}, ` : ''}
                        {product.location?.district}, {product.location?.state}
                      </span>
                      <TrustScoreBadge score={product.farmerId?.trustScore} size="sm" showLabel={false} />
                    </div>

                    {/* Price and Bidding Stats */}
                    <div className="bg-[#FAF7F2] rounded-xl p-3 border border-stone-200/80 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 font-medium">Reserve Floor:</span>
                        <span className="text-xs font-bold text-slate-700">
                          ₹{product.minBidPrice}/{product.unit}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-stone-200 pt-1.5">
                        <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                          <Gavel className="w-3.5 h-3.5 text-emerald-700" />
                          {hasBids ? 'Highest Bid:' : 'Starting Bid:'}
                        </span>
                        <span className="text-lg font-black text-slate-900">
                          ₹{displayBid}
                          <span className="text-xs font-normal text-slate-500 ml-1">/{product.unit}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card CTA Footer */}
                <div className="p-5 pt-0">
                  <Link
                    to={`/marketplace/${product._id}`}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
                  >
                    <Gavel className="w-4 h-4 text-emerald-400" />
                    <span>Enter Live Bidding Room ({product.bidsCount || 0} bids)</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MarketplacePage;
