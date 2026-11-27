import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Truck,
  CreditCard,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  X,
  MapPin,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getOrders();
      if (res.success) {
        setOrders(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filtered = orders.filter((o) => {
    const matchesSearch =
      !search ||
      o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
      o.farmerId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.buyerId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.productId?.title?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || o.orderStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalGMV = orders.reduce((sum, o) => sum + (o.finalAmount || 0), 0);
  const settledGMV = orders
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((sum, o) => sum + (o.finalAmount || 0), 0);
  const pendingGMV = orders
    .filter((o) => o.paymentStatus === 'PENDING_PAYMENT')
    .reduce((sum, o) => sum + (o.finalAmount || 0), 0);

  const handleExportCSV = () => {
    if (filtered.length === 0) return;
    const headers = ['Order #', 'Date', 'Product', 'Quantity', 'Unit Price', 'Total Amount', 'Farmer', 'Buyer', 'Payment Status', 'Order Status'];
    const rows = filtered.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toISOString(),
      `"${o.productId?.title || 'Produce'}"`,
      `${o.quantity} ${o.unit || 'kg'}`,
      o.unitPrice || 0,
      o.finalAmount || 0,
      `"${o.farmerId?.name || 'Farmer'}"`,
      `"${o.buyerId?.name || 'Buyer'}"`,
      o.paymentStatus,
      o.orderStatus,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `krushisetu_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-purple-600" />
            Platform Orders & Escrow Settlements Oversight
          </h1>
          <p className="text-xs text-slate-500">
            Real-time multi-role transaction ledger across all wholesale auctions and direct retail orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export Orders CSV
          </button>
          <button
            onClick={fetchOrders}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Total Gross Marketplace Volume (GMV)</span>
          <div className="text-2xl font-black text-slate-900">₹{totalGMV.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-400">{orders.length} total platform orders</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Settled Escrow Funds</span>
          <div className="text-2xl font-black text-emerald-700">₹{settledGMV.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-emerald-600 font-semibold">Guaranteed Payouts Disbursed</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Pending Escrow Lockups</span>
          <div className="text-2xl font-black text-amber-600">
            ₹{pendingGMV.toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] text-amber-600 font-semibold">
            {orders.filter((o) => o.paymentStatus === 'PENDING_PAYMENT').length} Orders Awaiting Confirmation
          </span>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by order #, farmer, buyer, produce..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto overflow-x-auto">
          {['ALL', 'PENDING_PAYMENT', 'PAID', 'DISPATCHED', 'DELIVERED', 'COMPLETED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg transition-all whitespace-nowrap ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500">Loading orders...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400 space-y-2">
          <p className="text-sm font-semibold">No platform orders found matching filters.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Order # & Date</th>
                  <th className="p-4">Produce Details</th>
                  <th className="p-4">Farmer Seller</th>
                  <th className="p-4">Buyer / Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Order State</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filtered.map((ord) => {
                  const isPaid = ord.paymentStatus === 'PAID';
                  return (
                    <tr key={ord._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-900 block">#{ord.orderNumber}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-900">{ord.productId?.title || 'Produce Lot'}</div>
                        <span className="text-[11px] text-slate-500">
                          {ord.quantity} {ord.unit} @ ₹{ord.unitPrice}/{ord.unit}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-900 block">{ord.farmerId?.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{ord.farmerId?.mobile}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-900 block">{ord.buyerId?.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{ord.buyerId?.mobile}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-black text-slate-900 text-sm block">
                          ₹{ord.finalAmount?.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-slate-400">Platform Fee: ₹{ord.platformFee || 0}</span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.paymentStatus}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 uppercase">
                          {ord.orderStatus?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(ord)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-600 text-white font-bold text-xs inline-flex items-center gap-1 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Inspection Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-6 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Order Inspection Dossier #{selectedOrder.orderNumber}
                </h3>
                <span className="text-xs text-slate-400">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Produce Details</span>
                <h4 className="font-bold text-sm text-slate-900">{selectedOrder.productId?.title || 'Produce Item'}</h4>
                <div className="text-slate-600">
                  Quantity: <strong>{selectedOrder.quantity} {selectedOrder.unit}</strong>
                </div>
                <div className="text-slate-600">
                  Unit Price: <strong>₹{selectedOrder.unitPrice} / {selectedOrder.unit}</strong>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-2">
                <span className="text-[10px] text-purple-600 font-bold uppercase block">Financial Settlement</span>
                <div className="text-lg font-black text-slate-900">
                  ₹{selectedOrder.finalAmount?.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-slate-600">
                  Platform Fee: <strong>₹{selectedOrder.platformFee || 0}</strong>
                </div>
                <div className="text-[11px] text-emerald-700 font-bold">
                  Net Farmer Payout: ₹{((selectedOrder.finalAmount || 0) - (selectedOrder.platformFee || 0)).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-700">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Farmer Seller</span>
                <strong className="text-slate-900 block">{selectedOrder.farmerId?.name}</strong>
                <span className="text-slate-500 font-mono">{selectedOrder.farmerId?.mobile}</span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Buyer / Customer</span>
                <strong className="text-slate-900 block">{selectedOrder.buyerId?.name}</strong>
                <span className="text-slate-500 font-mono">{selectedOrder.buyerId?.mobile}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
