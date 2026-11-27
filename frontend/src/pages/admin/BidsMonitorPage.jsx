import React, { useState, useEffect } from 'react';
import {
  Activity,
  Gavel,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  IndianRupee,
} from 'lucide-react';
import api from '../../services/api';
import TrustScoreBadge from '../../components/TrustScoreBadge';
import { useSocket } from '../../context/SocketContext';

const BidsMonitorPage = () => {
  const [bids, setBids] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const { socket } = useSocket();

  const fetchBids = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/bids', { params: { page, limit: 20 } });
      if (res.success) {
        setBids(res.data.bids || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching bids:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBids();
  }, [page]);

  // Real-time socket updates for new bids
  useEffect(() => {
    if (!socket) return;
    const handleNewBid = () => {
      fetchBids();
    };
    socket.on('adminNewBid', handleNewBid);
    socket.on('newBid', handleNewBid);

    return () => {
      socket.off('adminNewBid', handleNewBid);
      socket.off('newBid', handleNewBid);
    };
  }, [socket]);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-purple-600" />
            Live Marketplace Bids Stream ({pagination.total})
          </h1>
          <p className="text-xs text-slate-500">
            Real-time feed of all bids submitted across all active produce auction rooms nationwide.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-purple-50 text-purple-800 border border-purple-300 px-3 py-1.5 rounded-full text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-purple-600 animate-ping"></span>
            <span>Live Feed Active</span>
          </div>
          <button
            onClick={fetchBids}
            className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 text-xs font-bold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Streaming real-time auction bids...</p>
        </div>
      ) : bids.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
          No bids recorded on the platform yet.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Time Placed</th>
                  <th className="p-4">Produce Lot</th>
                  <th className="p-4">Buyer / Bidder</th>
                  <th className="p-4">Bid Rate</th>
                  <th className="p-4">Total Value</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {bids.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                      {new Date(b.placedAt).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <strong className="text-slate-900 block text-sm">{b.productId?.title || 'Crop Lot'}</strong>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">{b.productId?.category}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div>
                          <strong className="text-slate-900 block">{b.traderId?.name || 'Buyer'}</strong>
                          <span className="text-[10px] text-slate-400 font-mono">{b.traderId?.mobile}</span>
                        </div>
                        <TrustScoreBadge score={b.traderId?.trustScore} size="sm" showLabel={false} />
                      </div>
                    </td>
                    <td className="p-4 font-black text-emerald-700 text-sm">
                      ₹{b.bidAmount}/{b.productId?.unit || 'KG'}
                    </td>
                    <td className="p-4 font-bold text-slate-900">
                      ₹{(b.totalBidAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          b.status === 'WINNING'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'OUTBID'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-slate-400 text-[10px]">
                      {b.ipAddress || '127.0.0.1'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Showing Page {pagination.currentPage} of {pagination.totalPages} ({pagination.total} bids)</span>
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
    </div>
  );
};

export default BidsMonitorPage;
