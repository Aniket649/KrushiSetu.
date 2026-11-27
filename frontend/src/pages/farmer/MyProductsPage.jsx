import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  PlusCircle,
  Gavel,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Eye,
  Edit,
  Trash2,
  RotateCcw,
  X,
  Save,
} from 'lucide-react';
import api from '../../services/api';
import productApi from '../../services/productApi';
import AgriCropImage from '../../components/AgriCropImage';

const MyProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalProduct, setEditModalProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState(null);

  const fetchMyProducts = async () => {
    try {
      const res = await api.get('/farmers/products');
      if (res.success) {
        setProducts(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching farmer products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const openEditModal = (product) => {
    setEditModalProduct(product);
    setEditFormData({
      title: product.title || '',
      category: product.category || 'Vegetables',
      variety: product.variety || '',
      quantity: product.quantity || 1,
      unit: product.unit || 'KG',
      expectedPrice: product.expectedPrice || 0,
      minBidPrice: product.minBidPrice || 0,
      qualityGrade: product.qualityGrade || 'A',
      organicCertified: product.organicCertified || false,
      description: product.description || '',
    });
    setMsg(null);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editModalProduct) return;
    setSubmitting(true);
    try {
      const res = await productApi.updateProduct(editModalProduct._id, editFormData);
      if (res.success) {
        setMsg({ type: 'success', text: 'Produce listing updated successfully!' });
        fetchMyProducts();
        setTimeout(() => setEditModalProduct(null), 1200);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to update produce listing.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId, title) => {
    if (!window.confirm(`Are you sure you want to cancel and remove the listing for "${title}"?`)) {
      return;
    }
    try {
      const res = await productApi.deleteProduct(productId);
      if (res.success) {
        setProducts(products.filter((p) => p._id !== productId));
      }
    } catch (err) {
      alert(err.message || 'Could not cancel listing.');
    }
  };

  const handleResubmitProduct = async (productId) => {
    try {
      const res = await productApi.resubmitProduct(productId);
      if (res.success) {
        fetchMyProducts();
      }
    } catch (err) {
      alert(err.message || 'Failed to resubmit produce.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Under Admin Review</span>;
      case 'APPROVED':
      case 'LIVE':
      case 'BIDDING':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Live Bidding Active</span>;
      case 'SOLD':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">Buyer Selected (Sold)</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">Completed</span>;
      case 'REJECTED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">Revision Required</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Sprout className="w-6 h-6 text-emerald-600" />
            My Produce Listings ({products.length})
          </h1>
          <p className="text-xs text-slate-500">
            Track auction status, review live buyer bids, and manage your crop lots.
          </p>
        </div>

        <Link
          to="/farmer/add-product"
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Add New Produce Lot</span>
        </Link>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500">Loading your produce listings...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Sprout className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-lg text-slate-800">No Produce Lots Listed Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            List your harvest lots to connect with 500+ verified buyers across India.
          </p>
          <Link
            to="/farmer/add-product"
            className="inline-block px-5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md"
          >
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {products.map((p) => {
            const hasBids = (p.bidsCount || 0) > 0;
            const isSold = p.status === 'SOLD' || p.status === 'COMPLETED';
            const isRejected = p.status === 'REJECTED';

            return (
              <div
                key={p._id}
                className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-emerald-300 shadow-sm transition-all flex flex-col gap-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 flex-shrink-0">
                      <AgriCropImage
                        src={p.images?.[0]}
                        title={p.title}
                        category={p.category}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-extrabold text-base text-slate-900">{p.title}</h3>
                        {getStatusBadge(p.status)}
                      </div>
                      <p className="text-xs text-slate-500">
                        Category: <strong>{p.category}</strong> • Lot: <strong>{p.quantity} {p.unit}</strong> • Expected: <strong>₹{p.expectedPrice}/{p.unit}</strong> • Reserve: <strong>₹{p.minBidPrice}/{p.unit}</strong>
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                        <span>Harvest: {new Date(p.harvestDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{p.location?.district}, {p.location?.state}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 flex-wrap">
                    <div className="text-left md:text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">
                        {hasBids ? 'Highest Active Bid' : 'Starting Reserve'}
                      </span>
                      <span className="text-xl font-black text-slate-900">
                        ₹{p.currentHighestBid || p.minBidPrice}
                        <span className="text-xs font-normal text-slate-500 ml-1">/{p.unit}</span>
                      </span>
                      <span className="text-xs font-bold text-emerald-700 block">
                        {p.bidsCount || 0} Bids Placed
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/marketplace/${p._id}`}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                        title="View Marketplace Page"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      {!isSold && (
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-2.5 rounded-xl border border-slate-200 text-blue-600 hover:bg-blue-50"
                          title="Edit Produce Details"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}

                      {!isSold && (
                        <button
                          onClick={() => handleDeleteProduct(p._id, p.title)}
                          className="p-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                          title="Cancel Listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      <Link
                        to={`/farmer/products/${p._id}/bids`}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
                      >
                        <Gavel className="w-4 h-4" />
                        <span>Compare Buyers ({p.bidsCount || 0})</span>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Rejection Notification Banner */}
                {isRejected && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-800">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                      <div>
                        <strong>Moderation Note: </strong>
                        <span>{p.rejectionReason || 'Please update pricing or lot details to meet APMC quality standards.'}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleResubmitProduct(p._id)}
                      className="px-3 py-1.5 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-700 flex items-center gap-1 flex-shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Resubmit</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Produce Modal */}
      {editModalProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Edit className="w-5 h-5 text-emerald-600" />
                Edit Produce Listing
              </h2>
              <button
                onClick={() => setEditModalProduct(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {msg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  msg.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                }`}
              >
                {msg.text}
              </div>
            )}

            <form onSubmit={handleUpdateProduct} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Crop Title</label>
                <input
                  type="text"
                  required
                  value={editFormData.title || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={editFormData.category || 'Vegetables'}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                  >
                    {['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Seeds'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Variety</label>
                  <input
                    type="text"
                    value={editFormData.variety || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, variety: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editFormData.quantity || 1}
                    onChange={(e) => setEditFormData({ ...editFormData, quantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unit</label>
                  <select
                    value={editFormData.unit || 'KG'}
                    onChange={(e) => setEditFormData({ ...editFormData, unit: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                  >
                    {['KG', 'QUINTAL', 'TON', 'CRATE', 'BAG'].map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Grade</label>
                  <select
                    value={editFormData.qualityGrade || 'A'}
                    onChange={(e) => setEditFormData({ ...editFormData, qualityGrade: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                  >
                    {['A+', 'A', 'B', 'C', 'Premium', 'Standard'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Expected Price (₹/Unit)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editFormData.expectedPrice || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, expectedPrice: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Minimum Bid Reserve (₹/Unit)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editFormData.minBidPrice || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, minBidPrice: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={editFormData.description || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditModalProduct(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>{submitting ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProductsPage;
