import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Gavel, Store, Eye, ArrowRight } from 'lucide-react';
import api from '../../services/api';

const BuyerBidsPage = () => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchBids = async () => {
    try {
      const res = await api.get('/buyers/bids');
      if (res.success) {
        setBids(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBids();
  }, []);

  const filteredBids = bids.filter((b) => {
    if (filterStatus === 'ALL') return true;
    return b.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Gavel className="w-6 h-6 text-amber-600" />
            My Auction Bids History ({bids.length})
          </h1>
          <p className="text-xs text-slate-500">
            Real-time status of all your placed bids on agricultural produce lots.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl text-xs font-bold">
          {['ALL', 'WINNING', 'OUTBID', 'ACCEPTED', 'CLOSED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                filterStatus === st
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading your bids...</p>
        </div>
      ) : filteredBids.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <Gavel className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-base text-slate-800">No Bids Found</h3>
          <p className="text-xs text-slate-500">
            Browse the marketplace to participate in live wholesale auctions.
          </p>
          <Link
            to="/marketplace"
            className="inline-block px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow"
          >
            Browse Marketplace Produce
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredBids.map((bid) => {
            const isWinning = bid.status === 'WINNING';
            const isOutbid = bid.status === 'OUTBID';
            const isAccepted = bid.status === 'ACCEPTED';

            return (
              <div
                key={bid._id}
                className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-amber-300 shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base text-slate-900">{bid.productId?.title}</h3>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isWinning
                          ? 'bg-emerald-100 text-emerald-800'
                          : isOutbid
                          ? 'bg-rose-100 text-rose-800'
                          : isAccepted
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isWinning ? 'LEADING BID' : isOutbid ? 'OUTBID' : isAccepted ? 'AUCTION WON' : bid.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Farmer: <strong>{bid.productId?.farmerId?.name}</strong> • Lot Size:{' '}
                    <strong>
                      {bid.productId?.quantity} {bid.productId?.unit}
                    </strong>
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Bid Placed: {new Date(bid.placedAt).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Your Bid Price</span>
                    <span className="text-xl font-black text-slate-900">
                      ₹{bid.bidAmount}
                      <span className="text-xs font-normal text-slate-500">/{bid.productId?.unit}</span>
                    </span>
                    <span className="text-xs font-bold text-emerald-700 block">
                      Total: ₹{bid.totalBidAmount?.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <Link
                    to={`/marketplace/${bid.productId?._id}`}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm ${
                      isOutbid
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <span>{isOutbid ? 'Raise Bid' : 'View Auction'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BuyerBidsPage;
