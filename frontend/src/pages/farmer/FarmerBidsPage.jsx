import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Gavel,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import api from '../../services/api';
import BidComparisonCard from '../../components/BidComparisonCard';

const FarmerBidsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [bids, setBids] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSelecting, setIsSelecting] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  const fetchBidsAndRecommendations = async () => {
    try {
      const res = await api.get(`/farmers/products/${id}/bids`);
      if (res.success) {
        setProduct(res.data.product);
        setBids(res.data.bids || []);
        setRecommendations(res.data.recommendations || []);
      }
    } catch (err) {
      console.error('Error fetching bids and recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBidsAndRecommendations();
  }, [id]);

  const handleSelectBid = async (bidId, rec) => {
    setFeedback({ error: '', success: '' });
    setIsSelecting(true);

    try {
      const res = await api.post('/farmers/select-bid', {
        productId: id,
        bidId,
      });

      if (res.success) {
        setFeedback({
          success: `🎉 Buyer ${rec.trader?.name} accepted! Order #${res.data.order.orderNumber} created. Redirecting to Order...`,
          error: '',
        });

        setTimeout(() => {
          navigate(`/farmer/orders`);
        }, 1500);
      }
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to select buyer.', success: '' });
      setIsSelecting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 font-semibold">Running AI Buyer Multi-Score Analyzer...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <Link
            to="/farmer/my-products"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-emerald-700 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Produce
          </Link>
          <h1 className="text-2xl font-black text-slate-900">
            Buyer Bids Comparison: {product?.title}
          </h1>
          <p className="text-xs text-slate-500">
            Lot: <strong>{product?.quantity} {product?.unit}</strong> • Reserve Floor: <strong>₹{product?.minBidPrice}/{product?.unit}</strong> • Current Highest: <strong>₹{product?.currentHighestBid}/{product?.unit}</strong>
          </p>
        </div>

        <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>{recommendations.length} Candidate Bids Evaluated</span>
        </div>
      </div>

      {feedback.error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{feedback.error}</span>
        </div>
      )}

      {feedback.success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{feedback.success}</span>
        </div>
      )}

      {/* Recommendations Cards Component */}
      <BidComparisonCard
        recommendations={recommendations}
        onSelectBid={handleSelectBid}
        isProcessing={isSelecting}
        product={product}
      />
    </div>
  );
};

export default FarmerBidsPage;
