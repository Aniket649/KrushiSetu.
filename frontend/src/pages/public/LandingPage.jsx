import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Store,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  MapPin,
  Award,
  Gavel,
  CheckCircle2,
  Users,
  Truck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import AgriCropImage from '../../components/AgriCropImage';
import { AGRI_HERO_IMAGES, AGRI_ACTIVITY_IMAGES } from '../../utils/cropImageUtils';

const LandingPage = () => {
  const { t } = useLanguage();
  const { isAuthenticated, isFarmer } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Preserve authentication requirement for selling produce
  const sellProduceRoute = isAuthenticated
    ? isFarmer
      ? '/farmer/add-product'
      : '/farmer/dashboard'
    : '/login?redirect=/farmer/add-product';

  useEffect(() => {
    const fetchRecentListings = async () => {
      try {
        const res = await api.get('/products');
        if (res.success && res.data?.products) {
          setFeaturedProducts(res.data.products.slice(0, 6));
        }
      } catch (err) {
        console.error('Failed to load featured products for homepage:', err);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchRecentListings();
  }, []);

  // AgriBazaar-style produce category cards with real agricultural photography
  const produceCategories = [
    {
      title: 'Food Grains & Cereals',
      indic: 'धान्य',
      count: 'Wheat, Basmati, Maize',
      image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80',
      category: 'Grains',
    },
    {
      title: 'Fresh Vegetables',
      indic: 'भाजीपाला',
      count: 'Onion, Tomato, Potato',
      image: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=800&auto=format&fit=crop&q=80',
      category: 'Vegetables',
    },
    {
      title: 'Farm Fruits',
      indic: 'फळे',
      count: 'Banana, Mango, Citrus',
      image: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=800&auto=format&fit=crop&q=80',
      category: 'Fruits',
    },
    {
      title: 'Pulses & Oilseeds',
      indic: 'कडधान्ये',
      count: 'Soybean, Chana, Toor',
      image: 'https://images.unsplash.com/photo-1515942400420-2b98fed1f515?w=800&auto=format&fit=crop&q=80',
      category: 'Pulses',
    },
    {
      title: 'Cash Crops & Spices',
      indic: 'मसाले व नगदी पिके',
      count: 'Garlic, Cotton, Sugarcane',
      image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80',
      category: 'Spices',
    },
  ];

  return (
    <div className="space-y-16 pb-16 bg-[#FAFAF7]">
      {/* 1. HOMEPAGE HERO SECTION */}
      <section className="relative overflow-hidden min-h-[580px] sm:min-h-[640px] flex items-center bg-stone-900 text-white">
        {/* Full-width real photographic background: Indian farmer standing in green field with golden crops & natural sunlight */}
        <img
          src={AGRI_HERO_IMAGES.primary}
          alt="Indian farmer standing in a green crop field under natural sunlight"
          className="absolute inset-0 w-full h-full object-cover object-center"
          loading="eager"
        />

        {/* Subtle dark green overlay for high text contrast and readable white typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a2718]/92 via-[#0e3621]/80 to-[#122218]/70 mix-blend-multiply pointer-events-none" />
        <div className="absolute inset-0 bg-emerald-950/25 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
          <div className="max-w-3xl space-y-6">
            {/* Trust badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-900/60 backdrop-blur-md border border-emerald-400/30 text-emerald-200 text-xs font-bold uppercase tracking-wider shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Direct Agricultural Trade • Smart Agri-Marketplace</span>
            </div>

            {/* Exact Required Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12]">
              Connecting Farmers to Better Markets
            </h1>

            {/* Exact Required Supporting Text */}
            <p className="text-base sm:text-lg lg:text-xl text-stone-100 font-normal leading-relaxed max-w-2xl text-shadow-sm">
              Discover agricultural produce, connect with buyers, and manage your farm products through one simple marketplace.
            </p>

            {/* Exact Required Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-3">
              <Link
                to="/marketplace"
                className="px-8 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-sm sm:text-base shadow-xl shadow-emerald-950/40 transition-all flex items-center justify-center gap-2.5 border border-emerald-400/30"
              >
                <Store className="w-5 h-5" />
                <span>Explore Marketplace</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <Link
                to={sellProduceRoute}
                className="px-8 py-4 rounded-xl bg-[#FAF7F2] hover:bg-white active:scale-95 text-emerald-950 font-extrabold text-sm sm:text-base shadow-xl shadow-stone-950/30 transition-all flex items-center justify-center gap-2.5 border border-stone-200"
              >
                <Sprout className="w-5 h-5 text-emerald-700" />
                <span>Sell Your Produce</span>
              </Link>
            </div>

            {/* Live Metrics Ribbon - Professional agricultural statistics */}
            <div className="pt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl">
              <div className="p-3.5 rounded-xl bg-stone-900/70 backdrop-blur-md border border-emerald-500/20 text-left">
                <span className="text-[11px] text-stone-300 block font-medium">Fair Farmer Returns</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-300">+15% to +22%</span>
                <span className="text-[10px] text-stone-400 block mt-0.5">Over local mandi rates</span>
              </div>

              <div className="p-3.5 rounded-xl bg-stone-900/70 backdrop-blur-md border border-emerald-500/20 text-left">
                <span className="text-[11px] text-stone-300 block font-medium">Real-Time Bidding</span>
                <span className="text-xl sm:text-2xl font-black text-amber-300">100% Direct</span>
                <span className="text-[10px] text-stone-400 block mt-0.5">Zero intermediary cuts</span>
              </div>

              <div className="p-3.5 rounded-xl bg-stone-900/70 backdrop-blur-md border border-emerald-500/20 text-left">
                <span className="text-[11px] text-stone-300 block font-medium">Digital Escrow</span>
                <span className="text-xl sm:text-2xl font-black text-teal-300">Safe Payouts</span>
                <span className="text-[10px] text-stone-400 block mt-0.5">Verified OTP handover</span>
              </div>

              <div className="p-3.5 rounded-xl bg-stone-900/70 backdrop-blur-md border border-emerald-500/20 text-left">
                <span className="text-[11px] text-stone-300 block font-medium">Multilingual Reach</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-300">EN • हिं • मरा</span>
                <span className="text-[10px] text-stone-400 block mt-0.5">Simple for every farmer</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BROWSE BY COMMODITY / PRODUCE CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Agricultural Commodities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Browse by Produce Category
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {produceCategories.map((cat) => (
            <Link
              key={cat.category}
              to={`/marketplace?category=${encodeURIComponent(cat.category)}`}
              className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative h-36 overflow-hidden bg-stone-100">
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2 text-[11px] font-bold text-emerald-200 bg-emerald-950/80 px-2 py-0.5 rounded-md">
                  {cat.indic}
                </span>
              </div>
              <div className="p-3.5 space-y-1">
                <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {cat.title}
                </h3>
                <p className="text-[11px] text-slate-500">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. LIVE FEATURED PRODUCE SHOWCASE (Real database products) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              Live Mandi Lots Available
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Active Produce Listings
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Verified crop lots listed directly by farmers across Maharashtra, Punjab, Karnataka, and Madhya Pradesh.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
          >
            <span>Explore All Lots</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-stone-200 animate-pulse space-y-3 h-80">
                <div className="bg-stone-200 h-44 rounded-xl w-full"></div>
                <div className="h-4 bg-stone-200 rounded w-3/4"></div>
                <div className="h-3 bg-stone-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-stone-200 space-y-3">
            <Sprout className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="font-bold text-slate-800">Fresh Produce Lots Arriving Soon</h3>
            <p className="text-xs text-slate-500">Check back shortly or list your harvest today.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => {
              const hasBids = product.currentHighestBid > 0;
              const displayPrice = hasBids ? product.currentHighestBid : product.minBidPrice;

              return (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl border border-stone-200 hover:border-emerald-500 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    {/* Consistent Aspect Ratio Crop Image */}
                    <div className="relative h-48 overflow-hidden bg-stone-100">
                      <AgriCropImage
                        src={product.images?.[0]}
                        title={product.title}
                        category={product.category}
                        alt={`${product.title} - KrushiSetu Agricultural Marketplace`}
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
                      </div>
                    </div>

                    {/* Product Details */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
                          {product.title}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Available Lot: <strong className="text-slate-800">{product.quantity} {product.unit}</strong>
                        </p>
                      </div>

                      {/* Location */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 pt-1 border-t border-stone-100">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                        <span className="truncate">
                          {product.location?.village ? `${product.location.village}, ` : ''}
                          {product.location?.district}, {product.location?.state}
                        </span>
                      </div>

                      {/* Pricing Block */}
                      <div className="bg-[#FAF7F2] rounded-xl p-3 border border-stone-200/80 space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Reserve Floor:</span>
                          <span className="font-semibold text-slate-700">₹{product.minBidPrice}/{product.unit}</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-stone-200 pt-1">
                          <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                            <Gavel className="w-3.5 h-3.5 text-emerald-700" />
                            {hasBids ? 'Current Bid:' : 'Starting Bid:'}
                          </span>
                          <span className="text-base font-black text-slate-900">
                            ₹{displayPrice}
                            <span className="text-xs font-normal text-slate-500 ml-0.5">/{product.unit}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Action */}
                  <div className="p-4 pt-0">
                    <Link
                      to={`/marketplace/${product._id}`}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
                    >
                      <Gavel className="w-3.5 h-3.5 text-emerald-400" />
                      <span>View Lot & Bid</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. PRACTICAL VALUE PILLARS (AgriBazaar Inspired Usability) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-700">
            Trust & Transparency
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Why Agricultural Trade Moves on KrushiSetu
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Designed for genuine farmers, wholesale buyers, and institutional purchasers with direct commodity settlement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <Sprout className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">Direct Farm-Gate Sourcing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Eliminate unnecessary intermediate middlemen. Farmers get paid full value, while buyers secure fresh crops straight from farms.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">Verified Quality Grades</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every lot is labeled with verified quality grade (Grade A+, A, B) and transparent moisture, packaging, and harvest metrics.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">Competitive Price Discovery</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Open digital auctioning lets multiple verified traders bid simultaneously, ensuring genuine market rates for every crop.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6 text-emerald-700" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">Escrow Payment Security</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Buyer funds are secured in escrow before dispatch and released promptly to the farmer upon verified OTP delivery handover.
            </p>
          </div>
        </div>
      </section>

      {/* 5. HARVEST TO MANDI JOURNEY (Real Agricultural Photography) */}
      <section className="bg-[#FAF7F2] border-y border-stone-200 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-800">
              Simple 3-Step Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              How KrushiSetu Bridges Farm to Mandi
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Real farm activities, transparent trade, and reliable agricultural logistics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm flex flex-col">
              <div className="relative h-48 overflow-hidden bg-stone-100">
                <img
                  src={AGRI_ACTIVITY_IMAGES.farmerField}
                  alt="Farmer inspecting crop quality in the field"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-emerald-700 text-white font-black text-xs px-2.5 py-1 rounded-lg shadow">
                  Step 01
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-extrabold text-base text-slate-900">1. List Produce at Harvest</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Farmer uploads actual crop photos, lot quantity, expected reserve floor price, and farm location within minutes.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm flex flex-col">
              <div className="relative h-48 overflow-hidden bg-stone-100">
                <img
                  src={AGRI_ACTIVITY_IMAGES.mandiMarket}
                  alt="Agricultural marketplace trading and wholesale produce"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-emerald-700 text-white font-black text-xs px-2.5 py-1 rounded-lg shadow">
                  Step 02
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-extrabold text-base text-slate-900">2. Transparent Digital Bidding</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Verified buyers, traders, and institutional food processors place competitive bids in real-time auction rooms.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm flex flex-col">
              <div className="relative h-48 overflow-hidden bg-stone-100">
                <img
                  src={AGRI_ACTIVITY_IMAGES.harvest}
                  alt="Farmers sorting and packaging fresh agricultural produce"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-emerald-700 text-white font-black text-xs px-2.5 py-1 rounded-lg shadow">
                  Step 03
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-extrabold text-base text-slate-900">3. Direct Handover & Payout</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Logistics pickup is tracked, and digital escrow payment is instantly transferred into the farmer's bank account upon OTP release.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION: FARMERS & BUYERS PORTAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-[#0e3621] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="space-y-3 max-w-2xl relative z-10">
            <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-300 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-500/30">
              Join India's Agricultural Network
            </span>
            <h2 className="text-3xl sm:text-4xl font-black leading-tight text-white">
              Ready to Buy or Sell Fresh Agricultural Produce?
            </h2>
            <p className="text-sm text-stone-200 leading-relaxed">
              Whether you are an individual farmer seeking competitive rates or a wholesale buyer requiring reliable truckload supply, KrushiSetu simplifies agricultural trade.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto relative z-10">
            <Link
              to={sellProduceRoute}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-stone-100 text-emerald-950 font-extrabold text-sm text-center shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Sprout className="w-4 h-4 text-emerald-700" />
              <span>Sell Your Produce</span>
            </Link>
            <Link
              to="/marketplace"
              className="px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-sm text-center shadow-md border border-emerald-500/50 transition-all flex items-center justify-center gap-2"
            >
              <Store className="w-4 h-4" />
              <span>Explore Marketplace</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
