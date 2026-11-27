import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Search,
  User,
  MapPin,
  Power,
  ShoppingBag,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import TrustScoreBadge from '../../components/TrustScoreBadge';

const CustomerManagementPage = () => {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [togglingId, setTogglingId] = useState(null);
  const [inspectCustomer, setInspectCustomer] = useState(null);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/customers', {
        params: { search, page, limit: 15 },
      });
      if (res.success) {
        setCustomers(res.data.customers || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, page]);

  const handleToggleStatus = async (user) => {
    setTogglingId(user._id);
    try {
      const res = await api.put(`/admin/users/${user._id}/toggle-status`);
      if (res.success) {
        setCustomers((prev) =>
          prev.map((c) => (c._id === user._id ? { ...c, isActive: res.data.isActive } : c))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to toggle customer status');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-teal-600" />
            Customer & Direct Consumer Accounts ({pagination.total})
          </h1>
          <p className="text-xs text-slate-500">
            Monitor direct retail consumers, delivery profiles, shopping baskets, and consumer grievances.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search customer by name, mobile, email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Customer Table */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading customer accounts...</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400 space-y-2">
          <ShoppingCart className="w-10 h-10 text-teal-500 mx-auto opacity-70" />
          <p className="text-sm font-semibold text-slate-700">No customer records found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Customer Details</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Basket / Wishlist</th>
                  <th className="p-4">Saved Addresses</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-xs">
                          {c.name?.charAt(0) || 'C'}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block text-sm">{c.name}</span>
                          <span className="text-[10px] text-slate-400">Joined {new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono">
                      <div className="font-semibold text-slate-900">{c.mobile}</div>
                      <div className="text-[10px] text-slate-400 font-sans">{c.email || 'No email registered'}</div>
                    </td>
                    <td className="p-4">
                      <span className="text-slate-800 font-semibold">{c.cartCount} Cart Items</span>
                      <span className="text-[10px] text-slate-400 block">{c.wishlistCount} Saved to Wishlist</span>
                    </td>
                    <td className="p-4">
                      <span className="text-slate-800 font-semibold">{c.savedAddressesCount} Delivery Address</span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                          c.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-rose-50 text-rose-800 border-rose-300'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setInspectCustomer(c)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] rounded-xl flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>

                        <button
                          onClick={() => handleToggleStatus(c)}
                          disabled={togglingId === c._id}
                          className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 ${
                            c.isActive
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{c.isActive ? 'Suspend' : 'Reactivate'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Showing Page {pagination.currentPage} of {pagination.totalPages} ({pagination.total} customers)</span>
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

      {/* Inspect Customer Modal */}
      {inspectCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                Customer Profile: {inspectCustomer.name}
              </h3>
              <button onClick={() => setInspectCustomer(null)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl">
                <div>
                  <span className="text-slate-400 block">Mobile Number</span>
                  <strong className="text-slate-800 font-mono">{inspectCustomer.mobile}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Email Address</span>
                  <strong className="text-slate-800">{inspectCustomer.email || 'N/A'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Cart Items</span>
                  <strong className="text-teal-700 font-bold">{inspectCustomer.cartCount} items in basket</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Account Status</span>
                  <strong className={inspectCustomer.isActive ? 'text-emerald-700' : 'text-rose-700'}>
                    {inspectCustomer.isActive ? 'Active' : 'Suspended'}
                  </strong>
                </div>
              </div>

              {inspectCustomer.profile?.savedAddresses?.length > 0 && (
                <div className="space-y-1">
                  <span className="text-slate-400 block uppercase font-bold text-[10px]">Saved Delivery Addresses</span>
                  <div className="space-y-1.5">
                    {inspectCustomer.profile.savedAddresses.map((addr, idx) => (
                      <div key={idx} className="p-2.5 border border-slate-200 rounded-xl flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-teal-600 mt-0.5" />
                        <div>
                          <strong className="text-slate-900">{addr.tag || 'Home'}:</strong> {addr.street}, {addr.city}, {addr.district}, {addr.state} - {addr.pincode}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setInspectCustomer(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerManagementPage;
