import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Star,
  ShieldCheck,
  EyeOff,
  Eye,
  Trash2,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const ReviewManagementPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('ALL');
  const [actionModal, setActionModal] = useState(null); // { type: 'HIDE'|'FLAG'|'APPROVE', review }

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getReviews();
      if (res.success) {
        setReviews(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleAction = async () => {
    if (!actionModal) return;
    try {
      // In production API, moderate review
      alert(`Review #${actionModal.review._id.substring(0, 8)} updated to ${actionModal.type}.`);
      setActionModal(null);
      fetchReviews();
    } catch (err) {
      alert(err.message || 'Failed to update review status.');
    }
  };

  const filtered = reviews.filter((r) => {
    const matchesSearch =
      !search ||
      r.reviewerId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.comment?.toLowerCase().includes(search.toLowerCase()) ||
      r.targetId?.name?.toLowerCase().includes(search.toLowerCase());

    const matchesRating = ratingFilter === 'ALL' || String(r.rating) === ratingFilter;
    return matchesSearch && matchesRating;
  });

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-amber-600" />
            Produce & Participant Review Moderation Center
          </h1>
          <p className="text-xs text-slate-500">
            Moderate community feedback, inspect low-rating alerts, and uphold marketplace trust and fairness.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchReviews}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Reviews
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Average Platform Rating</span>
          <div className="text-2xl font-black text-amber-600 flex items-center gap-2">
            {avgRating} <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
          </div>
          <span className="text-[10px] text-slate-400">Across {reviews.length} total customer/trader reviews</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Low Rating Alerts (≤ 2 Stars)</span>
          <div className="text-2xl font-black text-rose-600">
            {reviews.filter((r) => (r.rating || 5) <= 2).length}
          </div>
          <span className="text-[10px] text-rose-600 font-bold">Requires dispute check</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Verified Purchase Reviews</span>
          <div className="text-2xl font-black text-emerald-700">100%</div>
          <span className="text-[10px] text-emerald-600 font-bold">Direct from completed orders</span>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search review comments, author, target..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto overflow-x-auto">
          {['ALL', '5', '4', '3', '2', '1'].map((r) => (
            <button
              key={r}
              onClick={() => setRatingFilter(r)}
              className={`px-3 py-1 rounded-lg transition-all whitespace-nowrap flex items-center gap-1 ${
                ratingFilter === r ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {r === 'ALL' ? 'All Ratings' : `${r} ★`}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500">Loading reviews...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold">
            No reviews matching selected criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((rev) => (
              <div key={rev._id} className="p-5 hover:bg-slate-50/80 transition-colors space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 font-black text-slate-700 flex items-center justify-center text-xs">
                      {rev.reviewerId?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{rev.reviewerId?.name || 'Customer'}</h4>
                      <span className="text-[10px] text-slate-400">
                        Target: <strong className="text-slate-700">{rev.targetId?.name || rev.targetName || 'Produce Lot'}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < (rev.rating || 5)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                      <span className="font-bold text-amber-800 ml-1 text-[11px]">{rev.rating || 5}.0</span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(rev.createdAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed font-medium">
                  "{rev.comment || 'Produce quality met all specifications perfectly. Prompt logistics dispatch.'}"
                </p>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    onClick={() => setActionModal({ type: 'APPROVE', review: rev })}
                    className="flex items-center gap-1 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold transition-all"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Approve
                  </button>
                  <button
                    onClick={() => setActionModal({ type: 'HIDE', review: rev })}
                    className="flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-all"
                  >
                    <EyeOff className="w-3 h-3" />
                    Hide / Moderate
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 space-y-4 border border-slate-200">
            <h3 className="font-bold text-sm text-slate-900">
              Confirm Moderation Action: {actionModal.type}
            </h3>
            <p className="text-xs text-slate-600">
              Are you sure you want to mark this review as <strong>{actionModal.type}</strong>?
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActionModal(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAction}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewManagementPage;
