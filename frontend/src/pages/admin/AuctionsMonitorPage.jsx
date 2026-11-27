import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Gavel,
  ShieldCheck,
  Clock,
  Eye,
  AlertTriangle,
  Users,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import api from '../../services/api';
import CountdownTimer from '../../components/CountdownTimer';
import TrustScoreBadge from '../../components/TrustScoreBadge';
import { useSocket } from '../../context/SocketContext';

const AuctionsMonitorPage = () => {
  const [auctions, setAuctions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedAuction, setSelectedAuction] = useState(null);
  const [auctionDetails, setAuctionDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const { socket } = useSocket();

  const fetchAuctions = async () => {
    try {
      const res = await api.get('/admin/auctions', { params: { status: statusFilter } });
      if (res.success) {
        setAuctions(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, [statusFilter]);

  // Real-time socket sync
  useEffect(() => {
    if (!socket) return;
    const handleNewBid = (data) => {
      setAuctions((prev) =>
        prev.map((auc) =>
          auc._id === data.productId
            ? {
                ...auc,
                currentHighestBid: data.currentHighestBid,
                bidsCount: data.bidsCount,
                highestBidderId: data.highestBidder,
              }
            : auc
        )
      );
    };

    socket.on('newBid', handleNewBid);
    socket.on('adminNewBid', handleNewBid);

    return () => {
      socket.off('newBid', handleNewBid);
      socket.off('adminNewBid', handleNewBid);
    };
  }, [socket]);

  const inspectAuctionRoom = async (auc) => {
    setSelectedAuction(auc);
    setLoadingDetails(true);
    try {
      const res = await api.get(`/admin/auctions/${auc._id}`);
      if (res.success) {
        setAuctionDetails(res.data);
      }
    } catch (err) {
      console.error('Error fetching auction room details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Gavel className="w-6 h-6 text-emerald-600" />
            Live Agricultural Auctions Surveillance ({auctions.length})
          </h1>
          <p className="text-xs text-slate-500">
            Real-time auction room telemetry: monitor bids, detect last-second bursts, and audit AI buyer decision recommendations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-full text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping"></span>
            <span>WebSocket Live Sync Active</span>
          </div>
          <button
            onClick={fetchAuctions}
            className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 text-xs font-bold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold w-fit">
        {['ALL', 'LIVE', 'BIDDING', 'APPROVED', 'SOLD'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              statusFilter === st ? 'bg-white text-slate-900 shadow-sm font-black' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Connecting to live auction rooms...</p>
        </div>
      ) : auctions.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
          No auctions found matching filter.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4">Produce Lot</th>
                  <th className="p-4">Farmer</th>
                  <th className="p-4">Lot Size</th>
                  <th className="p-4">Reserve Min</th>
                  <th className="p-4">Current Highest</th>
                  <th className="p-4">Leading Bidder</th>
                  <th className="p-4">Bids Count</th>
                  <th className="p-4">Time Left</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {auctions.map((auc) => (
                  <tr key={auc._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 text-sm">{auc.title}</div>
                      <span className="text-[10px] text-slate-400 font-mono">ID: #{auc._id.slice(-6).toUpperCase()}</span>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">{auc.farmerId?.name || 'Farmer'}</td>
                    <td className="p-4 font-bold text-slate-900">
                      {auc.quantity} {auc.unit}
                    </td>
                    <td className="p-4 text-slate-600">₹{auc.minBidPrice}/{auc.unit}</td>
                    <td className="p-4 font-black text-emerald-700 text-sm">
                      ₹{auc.currentHighestBid || auc.minBidPrice}/{auc.unit}
                    </td>
                    <td className="p-4">
                      {auc.highestBidderId?.name ? (
                        <span className="font-bold text-slate-900">{auc.highestBidderId.name}</span>
                      ) : (
                        <span className="text-slate-400 italic">No Bids Yet</span>
                      )}
                    </td>
                    <td className="p-4 font-black text-purple-700">{auc.bidsCount || 0}</td>
                    <td className="p-4">
                      <CountdownTimer targetDate={auc.bidEndDate} compact={true} />
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => inspectAuctionRoom(auc)}
                        className="px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl font-bold text-[11px] inline-flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Room</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Comprehensive Auction Inspection Modal with Section 10 Sequence Timeline */}
      {selectedAuction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full p-6 sm:p-8 space-y-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  AUCTION TELEMETRY INSPECTION
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {selectedAuction.title} (Lot #{selectedAuction._id.slice(-6).toUpperCase()})
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedAuction(null);
                  setAuctionDetails(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {loadingDetails ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading auction telemetry and decision metrics...</div>
            ) : auctionDetails ? (
              <div className="space-y-6">
                {/* Product & Farmer Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block font-semibold">Farmer</span>
                    <strong className="text-slate-900">{auctionDetails.farmer?.name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Lot Size</span>
                    <strong className="text-slate-900">{selectedAuction.quantity} {selectedAuction.unit}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Current Top Bid</span>
                    <strong className="text-emerald-700 font-black text-sm">₹{auctionDetails.highestBid}/{selectedAuction.unit}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Total Bids Placed</span>
                    <strong className="text-purple-700 font-bold">{auctionDetails.totalBids}</strong>
                  </div>
                </div>

                {/* Section 10: Chronological Bidding Sequence Timeline */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-purple-600" />
                    Chronological Bidding Sequence Timeline
                  </h4>

                  {auctionDetails.timeline?.length === 0 ? (
                    <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-400">
                      No bids submitted on this auction yet.
                    </div>
                  ) : (
                    <div className="space-y-2 border border-slate-200 p-4 rounded-2xl bg-slate-50/50 max-h-48 overflow-y-auto font-mono text-xs">
                      {auctionDetails.timeline.map((step) => (
                        <div key={step.sequence} className="flex items-center justify-between p-2 bg-white rounded-xl border border-slate-200">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 font-black text-[10px] flex items-center justify-center">
                              {step.sequence}
                            </span>
                            <span className="font-sans font-bold text-slate-900">{step.bidderName}</span>
                            <span className="text-slate-400 text-[10px]">({step.timeFormatted})</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-emerald-700">₹{step.bidAmount}/{selectedAuction.unit}</span>
                            <span className="text-[10px] text-slate-500 font-sans">Total: ₹{step.totalBidAmount?.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section 10: Decision Engine Recommendations Breakdown */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    Candidate Multi-Factor Decision Evaluation
                  </h4>

                  <div className="space-y-2">
                    {auctionDetails.recommendations?.map((rec) => (
                      <div
                        key={rec.bidId}
                        className={`p-3.5 rounded-2xl border transition-all text-xs ${
                          rec.isTopRecommendation
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <strong className="text-slate-900 text-sm">{rec.trader.name}</strong>
                            <span className="text-emerald-700 font-bold">₹{rec.bidAmount}/{selectedAuction.unit}</span>
                            {rec.isTopRecommendation && (
                              <span className="text-[10px] font-black uppercase bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                                TOP RECOMMENDED
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-slate-600 font-mono">
                            <span>Decision Score: <strong className="text-slate-900">{rec.decisionScore}/100</strong></span>
                            <span>•</span>
                            <span>Risk: <strong className="text-slate-900">{rec.riskScore}/100</strong></span>
                            <span>•</span>
                            <span>Net Value: <strong className="text-emerald-700">₹{rec.expectedNetValue?.toLocaleString('en-IN')}</strong></span>
                          </div>
                        </div>

                        {rec.comparisonVsHighestBid && (
                          <p className="text-[11px] text-slate-600 mt-2 italic bg-white/80 p-2 rounded-xl border border-slate-200">
                            {rec.comparisonVsHighestBid}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  setSelectedAuction(null);
                  setAuctionDetails(null);
                }}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Close Room Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuctionsMonitorPage;
