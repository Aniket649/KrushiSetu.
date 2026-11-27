import React, { useState, useEffect } from 'react';
import { IndianRupee, TrendingUp, Download, CheckCircle2, Calendar, FileText } from 'lucide-react';
import api from '../../services/api';

const FarmerEarningsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchEarnings = async () => {
    try {
      const res = await api.get('/farmers/earnings');
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error fetching farmer earnings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 font-semibold">Calculating verified bank earnings...</p>
      </div>
    );
  }

  const { totalEarned = 0, paidOrdersCount = 0, orders = [], monthlyBreakdown = [] } = data || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <IndianRupee className="w-6 h-6 text-emerald-600" />
          Revenue & Settlement Invoices
        </h1>
        <p className="text-xs text-slate-500">
          Direct escrow settlements with zero middleman deductions.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-800 to-teal-950 text-white p-6 rounded-3xl shadow-lg space-y-1">
          <span className="text-xs text-emerald-200 font-semibold">Total Verified Payouts</span>
          <div className="text-3xl font-black text-emerald-400">
            ₹{totalEarned.toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] text-emerald-200 flex items-center gap-1 pt-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 100% Direct DBT Settled
          </span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Fulfilled Paid Transactions</span>
          <div className="text-3xl font-black text-slate-900">{paidOrdersCount}</div>
          <span className="text-[10px] text-emerald-700 font-bold">Completed Produce Lots</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Average Realization Rate</span>
          <div className="text-3xl font-black text-teal-600">
            ₹{paidOrdersCount > 0 ? Math.round(totalEarned / paidOrdersCount).toLocaleString('en-IN') : 0}
          </div>
          <span className="text-[10px] text-slate-400">Per Produce Lot</span>
        </div>
      </div>

      {/* Settlement Records Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900">Settled Invoices & Payout Records</h3>

        {orders.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">No settled payouts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Order #</th>
                  <th className="p-3">Produce Lot</th>
                  <th className="p-3">Buyer Trader</th>
                  <th className="p-3">Payout Amount</th>
                  <th className="p-3">Payment Mode</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-900">{ord.orderNumber}</td>
                    <td className="p-3 font-semibold text-slate-900">{ord.productId?.title}</td>
                    <td className="p-3">{ord.buyerId?.name}</td>
                    <td className="p-3 font-bold text-emerald-700">₹{ord.finalAmount?.toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                        UPI Escrow
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{new Date(ord.createdAt).toLocaleDateString()}</td>
                    <td className="p-3">
                      <button
                        onClick={() => window.print()}
                        className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerEarningsPage;
