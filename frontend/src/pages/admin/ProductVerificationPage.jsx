import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  MapPin,
  Calendar,
  IndianRupee,
  Sprout,
  ShieldCheck,
  Eye,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../../services/api';

const ProductVerificationPage = () => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rejectionModal, setRejectionModal] = useState({ open: false, product: null, reason: '' });
  const [processingId, setProcessingId] = useState(null);
  const [inspectProduct, setInspectProduct] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/products', {
        params: { category: categoryFilter, status: statusFilter, search, page, limit: 12 },
      });
      if (res.success) {
        setProducts(res.data.products || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, statusFilter, search, page]);

  const handleVerify = async (product, action, reason = '') => {
    if (action === 'REJECT' && !reason.trim()) {
      setMsg({ type: 'error', text: 'Rejection reason is required before rejecting a crop listing.' });
      return;
    }

    setProcessingId(product._id);
    setMsg({ type: '', text: '' });

    try {
      const res = await api.put(`/admin/products/${product._id}/verify`, {
        action,
        rejectionReason: reason,
      });

      if (res.success) {
        setMsg({
          type: 'success',
          text: `Produce '${product.title}' has been ${action === 'APPROVE' ? 'Approved & Published Live' : action === 'SUSPEND' ? 'Suspended' : 'Rejected'}. Audit log updated.`,
        });
        setRejectionModal({ open: false, product: null, reason: '' });
        fetchProducts();
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Verification update failed.' });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            Produce Quality & Listing Moderation ({pagination.total})
          </h1>
          <p className="text-xs text-slate-500">
            Inspect farm listings, photos, quality grades, and pricing standards before approving into the live marketplace.
          </p>
        </div>

        <button
          onClick={fetchProducts}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {msg.text && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 shadow-sm ${
            msg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search crop title, district, state..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="p-2 rounded-xl border border-slate-300 text-xs bg-white font-bold outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Vegetables">Vegetables</option>
            <option value="Fruits">Fruits</option>
            <option value="Grains">Grains</option>
            <option value="Pulses">Pulses</option>
            <option value="Spices">Spices</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="p-2 rounded-xl border border-slate-300 text-xs bg-white font-bold outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="APPROVED">Approved & Live</option>
            <option value="BIDDING">Active Bidding</option>
            <option value="SOLD">Sold</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading produce listings...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="font-bold text-base text-slate-800">No Listings Found</h3>
          <p className="text-xs text-slate-500">All submitted farmer produce listings have been verified and audited.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {products.map((p) => {
            const isPending = p.status === 'PENDING' || p.status === 'ADMIN_REVIEW';
            return (
              <div
                key={p._id}
                className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-emerald-300 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  {/* Images & Details */}
                  <div className="flex flex-col sm:flex-row items-start gap-4 flex-1">
                    <div className="w-full sm:w-36 h-32 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                      <img
                        src={
                          p.images?.[0] ||
                          'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80'
                        }
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                          {p.category}
                        </span>
                        <span className="text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                          Grade {p.qualityGrade || 'A+'}
                        </span>
                        {p.organicCertified && (
                          <span className="text-[10px] font-bold bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full">
                            🌿 100% Organic
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                            p.status === 'APPROVED' || p.status === 'LIVE' || p.status === 'BIDDING'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : p.status === 'REJECTED'
                              ? 'bg-rose-50 text-rose-800 border-rose-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>

                      <h3 className="text-base font-black text-slate-900">{p.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{p.description}</p>

                      <div className="flex items-center gap-3 text-xs text-slate-500 pt-1 flex-wrap">
                        <span>
                          Farmer: <strong>{p.farmerId?.name}</strong> (Trust: {p.farmerId?.trustScore || 85}/100)
                        </span>
                        <span>•</span>
                        <span>
                          Harvest: <strong>{new Date(p.harvestDate).toLocaleDateString()}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Location: <strong>{p.location?.district}, {p.location?.state}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Decision Column */}
                  <div className="flex flex-col sm:flex-row lg:flex-col justify-between items-start lg:items-end gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                    <div className="text-left lg:text-right space-y-0.5">
                      <div className="text-xs text-slate-700">
                        Reserve Min: <strong className="text-slate-900 font-bold">₹{p.minBidPrice}/{p.unit}</strong>
                      </div>
                      <div className="text-xs text-slate-700">
                        Expected: <strong className="text-emerald-700 font-black">₹{p.expectedPrice}/{p.unit}</strong>
                      </div>
                      <div className="text-xs font-bold text-slate-800">
                        Lot: {p.quantity} {p.unit} (₹{(p.minBidPrice * p.quantity).toLocaleString('en-IN')})
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setInspectProduct(p)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-xl flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> Inspect
                      </button>

                      {p.status !== 'REJECTED' && (
                        <button
                          onClick={() => setRejectionModal({ open: true, product: p, reason: '' })}
                          disabled={processingId === p._id}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] rounded-xl border border-rose-200 transition-all flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      )}

                      {p.status !== 'APPROVED' && p.status !== 'LIVE' && p.status !== 'BIDDING' && (
                        <button
                          onClick={() => handleVerify(p, 'APPROVE')}
                          disabled={processingId === p._id}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-xl shadow transition-all flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination Footer */}
          {pagination.totalPages > 1 && (
            <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span>Showing Page {pagination.currentPage} of {pagination.totalPages} ({pagination.total} listings)</span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg font-bold disabled:opacity-40 hover:bg-slate-50 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg font-bold disabled:opacity-40 hover:bg-slate-50 flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inspect Product Modal */}
      {inspectProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">{inspectProduct.title}</h3>
              <button onClick={() => setInspectProduct(null)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl">
                <div><span className="text-slate-400 block">Farmer Name</span><strong>{inspectProduct.farmerId?.name}</strong></div>
                <div><span className="text-slate-400 block">Category</span><strong>{inspectProduct.category}</strong></div>
                <div><span className="text-slate-400 block">Lot Quantity</span><strong>{inspectProduct.quantity} {inspectProduct.unit}</strong></div>
                <div><span className="text-slate-400 block">Reserve Price</span><strong>₹{inspectProduct.minBidPrice}/{inspectProduct.unit}</strong></div>
              </div>
              <div className="p-3 border border-slate-200 rounded-2xl">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Description</span>
                <p className="text-slate-800 mt-1">{inspectProduct.description}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={() => setInspectProduct(null)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">Close Inspection</button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Note Modal */}
      {rejectionModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200">
            <h3 className="font-bold text-base text-slate-900">
              Reject Listing: {rejectionModal.product?.title}
            </h3>
            <p className="text-xs text-slate-500">
              Provide a clear reason for rejection so the farmer can update their listing and resubmit.
            </p>

            <textarea
              rows="3"
              required
              value={rejectionModal.reason}
              onChange={(e) => setRejectionModal({ ...rejectionModal, reason: e.target.value })}
              placeholder="e.g. Please upload higher resolution photos of produce crates, or adjust minimum bid price closer to fair Mandi benchmark..."
              className="w-full p-3 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-rose-500"
            ></textarea>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectionModal({ open: false, product: null, reason: '' })}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleVerify(rejectionModal.product, 'REJECT', rejectionModal.reason)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductVerificationPage;
