import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  Download,
  ShieldCheck,
  RefreshCw,
  IndianRupee,
  Lock,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const PaymentManagementPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPayments();
      if (res.success) {
        setPayments(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching admin payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filtered = payments.filter((p) => {
    const matchesSearch =
      !search ||
      p.transactionId?.toLowerCase().includes(search.toLowerCase()) ||
      p.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
      p.buyerName?.toLowerCase().includes(search.toLowerCase()) ||
      p.farmerName?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalVolume = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalSettled = payments
    .filter((p) => p.status === 'PAID' || p.status === 'SETTLED')
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const escrowHeld = payments
    .filter((p) => p.status === 'ESCROW_HOLD' || p.status === 'PENDING')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const handleExportCSV = () => {
    if (filtered.length === 0) return;
    const headers = ['Transaction ID', 'Order Number', 'Buyer', 'Farmer', 'Amount (INR)', 'Platform Fee (INR)', 'Status', 'Gateway', 'Date'];
    const rows = filtered.map((p) => [
      p.transactionId || 'TXN-SIM',
      p.orderNumber || p.orderId,
      p.buyerName || 'Buyer',
      p.farmerName || 'Farmer',
      p.amount,
      p.platformFee || 0,
      p.status,
      p.gateway || 'Razorpay Escrow (Test)',
      new Date(p.createdAt || Date.now()).toISOString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `krushisetu_payments_ledger_${Date.now()}.csv`);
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
            <CreditCard className="w-6 h-6 text-emerald-600" />
            Escrow Settlement & Payment Transaction Ledger
          </h1>
          <p className="text-xs text-slate-500">
            Platform-wide transaction history, escrow fund lockups, and guaranteed farmer payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV Ledger
          </button>
          <button
            onClick={fetchPayments}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Sandbox Transparency Banner (Section 19) */}
      <div className="bg-amber-500/10 border border-amber-300 rounded-2xl p-4 flex items-center justify-between gap-3 text-amber-900">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-xs shrink-0">
            SANDBOX
          </div>
          <div>
            <h4 className="font-bold text-xs">Payment Gateway Integration: Sandbox / Simulated Test Mode</h4>
            <p className="text-[11px] text-amber-800/80">
              All transactions displayed below are verified through the platform mock escrow settlement cycle (Razorpay Testnet / UPI Simulator).
            </p>
          </div>
        </div>
        <span className="text-[10px] font-black uppercase tracking-wider bg-amber-200 text-amber-900 px-2.5 py-1 rounded-full shrink-0">
          TEST GATEWAY ACTIVE
        </span>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Processed Volume</span>
            <IndianRupee className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">₹{totalVolume.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-400">{payments.length} Recorded Transactions</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Settled Farmer Payouts</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-700">₹{totalSettled.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-emerald-600 font-bold">Transferred Directly to Farmer Bank A/C</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Escrow Funds Locked</span>
            <Lock className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-indigo-700">₹{escrowHeld.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-indigo-600 font-bold">Awaiting OTP Delivery Confirmation</span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search TXN #, order #, buyer, farmer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto overflow-x-auto">
          {['ALL', 'PAID', 'PENDING', 'ESCROW_HOLD', 'REFUNDED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg transition-all whitespace-nowrap ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500">Loading payment ledger...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold">
            No transactions matching current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Transaction ID & Date</th>
                  <th className="p-4">Order Link</th>
                  <th className="p-4">Buyer (Payer)</th>
                  <th className="p-4">Farmer (Payee)</th>
                  <th className="p-4">Gross Amount</th>
                  <th className="p-4">Platform Cut</th>
                  <th className="p-4">Gateway</th>
                  <th className="p-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filtered.map((tx) => {
                  const isPaid = tx.status === 'PAID' || tx.status === 'SETTLED';
                  const isHold = tx.status === 'ESCROW_HOLD' || tx.status === 'PENDING';
                  return (
                    <tr key={tx._id || tx.transactionId} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-900 block">
                          {tx.transactionId || `TXN-${tx._id?.substring(0, 8)}`}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(tx.createdAt || Date.now()).toLocaleString()}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="font-mono font-semibold text-emerald-700 block">
                          #{tx.orderNumber || tx.orderId || 'ORD-000'}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-slate-900">{tx.buyerName || 'Buyer'}</td>
                      <td className="p-4 font-bold text-slate-900">{tx.farmerName || 'Farmer'}</td>
                      <td className="p-4">
                        <span className="font-black text-slate-900 text-sm block">
                          ₹{(tx.amount || 0).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-semibold">
                          Net Pay: ₹{((tx.amount || 0) - (tx.platformFee || 0)).toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-slate-600">
                        ₹{(tx.platformFee || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="p-4">
                        <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          {tx.gateway || 'Razorpay / UPI'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800'
                              : isHold
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentManagementPage;
