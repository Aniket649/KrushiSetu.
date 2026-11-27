import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gavel, MapPin, Users, Award } from 'lucide-react';
import api from '../../services/api';
import AgriCropImage from '../../components/AgriCropImage';

const BulkLotsPage = () => {
  const [lots, setLots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [price, setPrice] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/aggregations')
      .then((response) => setLots(response.data || []))
      .catch((error) => setMessage(error.message || 'Unable to load bulk lots.'))
      .finally(() => setLoading(false));
  }, []);

  const placeBid = async (event) => {
    event.preventDefault();
    try {
      await api.post('/aggregations/bids', { aggregationId: selected._id, pricePerUnit: Number(price), message });
      setMessage('Bulk bid submitted for farmer confirmation.');
      setSelected(null);
      setPrice('');
    } catch (error) {
      setMessage(error.message || 'Unable to place bulk bid.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <Link to="/marketplace/produce" className="text-xs font-bold text-emerald-800">
            ← Fresh Produce
          </Link>
          <h1 className="mt-2 text-3xl font-black text-slate-900">🤝 Institutional Bulk Lots</h1>
          <p className="mt-1 text-sm text-slate-600">
            Combined multi-farmer aggregation lots for wholesalers, processors, and bulk exporters.
          </p>
        </div>

        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center text-sm font-semibold text-slate-500 border border-stone-200">
            Loading bulk lots...
          </div>
        ) : lots.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-slate-600">
            No open bulk lots are available yet.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {lots.map((lot) => (
              <article
                key={lot._id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-stone-100">
                    <AgriCropImage
                      title={lot.crop}
                      category="Grains"
                      alt={lot.crop}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Bulk Lot
                      </span>
                      <span className="bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                        <Award className="w-3 h-3" /> Grade {lot.grade}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-xl font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                          {lot.crop}
                        </h2>
                        <p className="text-xs text-slate-500">{lot.variety || 'Standard variety'}</p>
                      </div>
                      <Gavel className="h-6 w-6 text-emerald-700" />
                    </div>

                    <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-3.5">
                      <strong className="block text-2xl font-black text-emerald-900">
                        {lot.totalQuantity} {lot.unit}
                      </strong>
                      <span className="text-xs text-slate-600">Combined aggregated pool</span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 border-t border-stone-100 pt-2">
                      <p className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-emerald-700" /> {lot.farmerContributions?.length || 0} farmer contributors
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-emerald-700" /> {lot.location?.district}, {lot.location?.state}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => setSelected(lot)}
                    className="min-h-11 w-full rounded-xl bg-slate-900 hover:bg-emerald-700 text-sm font-bold text-white transition-colors shadow-sm"
                  >
                    Place Bulk Bid
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {selected && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 sm:items-center">
            <form onSubmit={placeBid} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl border border-stone-200">
              <h2 className="text-xl font-black text-slate-900">Bid on Bulk {selected.crop}</h2>
              <p className="text-xs text-slate-500">
                {selected.totalQuantity} {selected.unit} • Verified aggregated lot
              </p>
              <label className="block">
                <span className="block text-xs font-bold text-slate-700 mb-1">Price per {selected.unit} (₹) *</span>
                <input
                  required
                  min="0.01"
                  type="number"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-bold text-slate-700 mb-1">Message to Farmers</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows="3"
                  className="w-full p-3 rounded-xl border border-stone-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="min-h-11 flex-1 rounded-xl border border-stone-300 text-sm font-bold text-slate-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-11 flex-1 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-sm font-bold text-white transition-colors shadow"
                >
                  Submit Proposal
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkLotsPage;