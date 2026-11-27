import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Gavel,
  ShieldCheck,
  MapPin,
  Clock,
  Sparkles,
  Award,
  Sprout,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Lock,
  ShoppingBag,
  CreditCard,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import CountdownTimer from '../../components/CountdownTimer';
import TrustScoreBadge from '../../components/TrustScoreBadge';
import PriceIntelligenceCard from '../../components/PriceIntelligenceCard';
import SandboxPaymentModal from '../../components/SandboxPaymentModal';
import AgriCropImage from '../../components/AgriCropImage';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, role, addToCart } = useAuth();
  const { joinAuction, leaveAuction, placeBidSocket, socket } = useSocket();

  const [productData, setProductData] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidInput, setBidInput] = useState('');
  const [isPlacingBid, setIsPlacingBid] = useState(false);
  const [bidError, setBidError] = useState('');
  const [bidSuccess, setBidSuccess] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Direct Buy State
  const [activePurchaseTab, setActivePurchaseTab] = useState(role === 'CUSTOMER' ? 'direct' : 'auction');
  const [directQty, setDirectQty] = useState(10);
  const [isDirectOrdering, setIsDirectOrdering] = useState(false);
  const [directOrderError, setDirectOrderError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const fetchProductDetails = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      if (res.success) {
        setProductData(res.data);
        setBids(res.data.bids || []);
        // Suggest next minimum bid
        const nextMin = (res.data.product.currentHighestBid || res.data.product.minBidPrice) + 1;
        setBidInput(String(nextMin));
      }
    } catch (err) {
      console.error('Error fetching product details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
    joinAuction(id);

    // Listen for live Socket broadcasts
    if (socket) {
      socket.on('newBid', (payload) => {
        if (payload.productId === id) {
          setProductData((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              product: {
                ...prev.product,
                currentHighestBid: payload.currentHighestBid,
                bidsCount: payload.bidsCount,
                highestBidderId: payload.highestBidder,
              },
            };
          });

          setBids((prev) => [payload.bid, ...prev.filter((b) => b._id !== payload.bid._id)]);
          setBidInput(String(payload.currentHighestBid + 1));
        }
      });
    }

    return () => {
      leaveAuction(id);
      if (socket) {
        socket.off('newBid');
      }
    };
  }, [id, socket]);

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    setBidError('');
    setBidSuccess('');

    if (!isAuthenticated) {
      setBidError('Please login as a verified Buyer to participate in live bidding.');
      return;
    }

    if (role !== 'TRADER' && role !== 'BUYER') {
      setBidError('Only registered and verified Buyers can place competitive auction bids.');
      return;
    }

    const numericBid = Number(bidInput);
    const minAllowed = productData.product.currentHighestBid || productData.product.minBidPrice;

    if (numericBid <= minAllowed) {
      setBidError(`Bid must be higher than current highest bid of ₹${minAllowed}/${productData.product.unit}.`);
      return;
    }

    setIsPlacingBid(true);
    placeBidSocket(id, numericBid, (response) => {
      setIsPlacingBid(false);
      if (response && response.success) {
        setBidSuccess(`✅ Bid of ₹${numericBid}/${productData.product.unit} confirmed and broadcast live!`);
      } else {
        setBidError(response?.message || 'Failed to place bid.');
      }
    });
  };

  const handleDirectPurchase = async (e) => {
    e.preventDefault();
    setDirectOrderError('');

    if (!isAuthenticated) {
      setDirectOrderError('Please login to place a farm-gate retail order.');
      return;
    }

    const orderQuantity = Number(directQty);
    if (isNaN(orderQuantity) || orderQuantity <= 0) {
      setDirectOrderError('Please enter a valid quantity.');
      return;
    }

    setIsDirectOrdering(true);
    try {
      const res = await api.post('/orders', {
        productId: id,
        quantity: orderQuantity,
      });

      if (res.success) {
        setCreatedOrder(res.data);
        setPaymentModalOpen(true);
      } else {
        setDirectOrderError(res.message || 'Failed to place order.');
      }
    } catch (err) {
      setDirectOrderError(err.message || 'Error processing direct purchase.');
    } finally {
      setIsDirectOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 font-semibold">Connecting to Real-Time Produce Auction Room...</p>
      </div>
    );
  }

  if (!productData || !productData.product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h3 className="text-xl font-bold text-slate-800">Produce listing not found.</h3>
        <Link to="/marketplace" className="text-xs font-bold text-emerald-600 underline">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  const { product, farmerProfile, priceIntelligence } = productData;
  const currentHighest = product.currentHighestBid || product.minBidPrice;
  const isAuctionLive = ['APPROVED', 'LIVE', 'BIDDING'].includes(product.status);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner & Breadcrumb */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link to="/marketplace" className="hover:text-emerald-600">Marketplace</Link>
          <span>/</span>
          <span className="text-slate-900 font-bold">{product.category}</span>
          <span>/</span>
          <span className="text-slate-600 truncate max-w-xs">{product.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1 rounded-full text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping"></span>
            <span>Socket.IO Live Room Connected</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Gallery & Bidding Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Media & Product Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Hero Gallery */}
          <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm space-y-3 p-4">
            <div className="relative h-80 sm:h-96 rounded-2xl overflow-hidden bg-slate-100">
              <AgriCropImage
                src={product.images?.[activeImageIndex] || product.images?.[0]}
                title={product.title}
                category={product.category}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="bg-emerald-600/95 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full shadow">
                  Grade {product.qualityGrade}
                </span>
                {product.organicCertified && (
                  <span className="bg-teal-700/95 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full shadow flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> 100% Organic
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Row */}
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                      activeImageIndex === idx ? 'border-emerald-600 scale-95' : 'border-slate-200 opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info Sheet */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 inline-block">
                {product.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {product.title}
              </h1>
              <p className="text-xs text-slate-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Key Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Available Lot</span>
                <span className="text-sm font-extrabold text-slate-900">
                  {product.quantity} {product.unit}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Harvest Date</span>
                <span className="text-sm font-extrabold text-slate-900">
                  {new Date(product.harvestDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Expected Price</span>
                <span className="text-sm font-extrabold text-slate-900">
                  ₹{product.expectedPrice}/{product.unit}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Variety</span>
                <span className="text-sm font-extrabold text-slate-900 truncate block">
                  {product.variety || 'Standard'}
                </span>
              </div>
            </div>
          </div>

          {/* Farmer Profile Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md shadow-emerald-600/20">
                {product.farmerId?.name?.charAt(0) || 'F'}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-base text-slate-900">{product.farmerId?.name}</h4>
                  <TrustScoreBadge score={product.farmerId?.trustScore} size="sm" />
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {product.location?.village}, {product.location?.district}, {product.location?.state}
                </p>
              </div>
            </div>

            <div className="text-right text-xs">
              <span className="text-slate-400 block font-medium">Farmer Rating</span>
              <span className="text-amber-600 font-black text-base">★ 4.8 / 5.0</span>
              <span className="text-[10px] text-slate-400 block">Verified Aadhaar KYC</span>
            </div>
          </div>

          {/* Price Intelligence Recharts Module */}
          <PriceIntelligenceCard priceIntelligence={priceIntelligence} />
        </div>

        {/* Right Column: Live Bidding / Direct Buy Terminal (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Purchase Mode Toggle */}
          <div className="bg-white rounded-3xl border-2 border-emerald-400/80 p-6 shadow-xl space-y-5 sticky top-24">
            {/* Tab Selection */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button
                onClick={() => setActivePurchaseTab('auction')}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                  activePurchaseTab === 'auction'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Gavel className="w-3.5 h-3.5" />
                <span>Buyer Bidding</span>
              </button>
              <button
                onClick={() => setActivePurchaseTab('direct')}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                  activePurchaseTab === 'direct'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Direct Farm Buy</span>
              </button>
            </div>

            {/* Mode 1: Auction Bidding for Traders */}
            {activePurchaseTab === 'auction' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mb-0.5">
                      🔴 Live Bidding Terminal
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900">Competitive Auction</h3>
                  </div>
                  <CountdownTimer targetDate={product.bidEndDate} />
                </div>

                {/* Current Highest Bid Banner */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 rounded-2xl space-y-2 relative overflow-hidden shadow-md">
                  <div className="flex justify-between items-center text-xs text-slate-300">
                    <span>Current Highest Bid</span>
                    <span className="font-mono bg-slate-800 px-2 py-0.5 rounded-md text-emerald-400 font-bold">
                      {bids.length} Active Bids
                    </span>
                  </div>

                  <div className="text-3xl font-black text-emerald-400 flex items-baseline gap-1">
                    ₹{currentHighest}
                    <span className="text-sm font-normal text-slate-300">/{product.unit}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-slate-700">
                    <span>Lot Total Value:</span>
                    <span className="font-bold text-white text-sm">
                      ₹{(currentHighest * product.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Bid Input Form */}
                {isAuctionLive ? (
                  <form onSubmit={handlePlaceBid} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Enter Your New Bid Price (₹ per {product.unit})
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">
                          ₹
                        </span>
                        <input
                          type="number"
                          step="1"
                          min={currentHighest + 1}
                          value={bidInput}
                          onChange={(e) => setBidInput(e.target.value)}
                          placeholder={`Min ₹${currentHighest + 1}`}
                          className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-base font-bold text-slate-900 outline-none"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        Must be greater than current highest bid (₹{currentHighest}/{product.unit}).
                      </span>
                    </div>

                    {bidError && (
                      <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{bidError}</span>
                      </div>
                    )}

                    {bidSuccess && (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{bidSuccess}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isPlacingBid}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                    >
                      <Gavel className="w-4 h-4" />
                      <span>{isPlacingBid ? 'Submitting Bid...' : 'Submit Real-Time Bid'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-1">
                    <Lock className="w-6 h-6 text-slate-400 mx-auto" />
                    <h4 className="font-bold text-xs text-slate-700">Bidding Closed</h4>
                    <p className="text-[11px] text-slate-500">Farmer is reviewing candidate bids.</p>
                  </div>
                )}
              </div>
            ) : (
              /* Mode 2: Direct Retail Buy for Customers */
              <form onSubmit={handleDirectPurchase} className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full inline-block mb-0.5 border border-teal-200">
                    🛒 Direct Farm-Gate Buy
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900">Instant Spot Purchase</h3>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-semibold">Price per {product.unit}:</span>
                    <span className="font-black text-slate-900">₹{product.expectedPrice}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-semibold">Available Quantity:</span>
                    <span className="font-bold text-emerald-700">{product.quantity} {product.unit}</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Purchase Quantity ({product.unit}):</span>
                    <span className="text-emerald-700 font-black">{directQty} {product.unit}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max={product.quantity}
                    value={directQty}
                    onChange={(e) => setDirectQty(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                {/* Total Cost Highlight */}
                <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-900">Total Purchase Amount:</span>
                  <span className="text-lg font-black text-emerald-700">
                    ₹{(directQty * product.expectedPrice).toLocaleString('en-IN')}
                  </span>
                </div>

                {directOrderError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{directOrderError}</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, directQty);
                      setBidSuccess(`Added ${directQty} ${product.unit} of ${product.title} to your cart!`);
                    }}
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isDirectOrdering}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>{isDirectOrdering ? 'Ordering...' : 'Buy Now'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* Live Bids History Stream */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">Live Bids Stream:</span>
                <span className="text-slate-400 text-[11px]">Real-time update</span>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                {bids.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-3">No bids placed yet. Be the first!</p>
                ) : (
                  bids.map((bid, i) => {
                    const isWinning = i === 0 || bid.status === 'WINNING';
                    return (
                      <div
                        key={bid._id || i}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                          isWinning
                            ? 'bg-emerald-50 border-emerald-300 shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isWinning ? 'bg-emerald-600 animate-ping' : 'bg-slate-400'
                            }`}
                          ></span>
                          <div>
                            <span className="font-bold text-slate-800 block">
                              {bid.traderId?.name || 'Verified Buyer'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {new Date(bid.placedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="font-extrabold text-sm text-slate-900 block">
                            ₹{bid.bidAmount}/{product.unit}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isWinning
                                ? 'bg-emerald-200 text-emerald-900'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {isWinning ? 'LEADING' : 'OUTBID'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
