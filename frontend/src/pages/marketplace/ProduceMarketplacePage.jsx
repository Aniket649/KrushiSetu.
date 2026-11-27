import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Search, Sprout, Award, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import AgriCropImage from '../../components/AgriCropImage';

const ProduceMarketplacePage = () => {
  const [listings, setListings] = useState([]);
  const [crop, setCrop] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadListings = async (search = crop) => {
    setLoading(true);
    try {
      const response = await api.get('/produce', { params: search ? { crop: search } : {} });
      setListings(response.data || []);
    } catch (error) {
      setMessage(error.message || 'Unable to load fresh produce.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings('');
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end border-b border-stone-200 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">KrushiSetu Direct Produce</p>
            <h1 className="mt-1 text-3xl font-black text-slate-900">Fresh Farm Produce Marketplace</h1>
            <p className="mt-1 text-sm text-slate-600">Discover farmer-listed produce directly from harvest fields across India.</p>
          </div>
          <Link
            to="/farmer/produce/new"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-extrabold text-white hover:bg-emerald-600 transition-colors shadow-sm"
          >
            <Sprout className="h-4 w-4" />
            <span>List Produce</span>
          </Link>
        </div>

        {/* Search */}
        <div className="flex gap-2 rounded-2xl border border-stone-200 bg-white p-2.5 shadow-sm">
          <Search className="ml-2.5 mt-2.5 h-5 w-5 text-stone-400" />
          <input
            value={crop}
            onChange={(event) => setCrop(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && loadListings()}
            placeholder="Search crop or variety (e.g. Wheat, Tomato, Onion, Rice)..."
            className="min-h-10 min-w-0 flex-1 px-2 text-sm outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={() => loadListings()}
            className="min-h-10 rounded-xl bg-slate-900 px-5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
          >
            Search
          </button>
        </div>

        {message && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center text-sm font-semibold text-slate-500 border border-stone-200">
            Loading produce listings...
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-slate-600">
            No approved produce listings match this search.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <article
                key={listing._id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-stone-100">
                    <AgriCropImage
                      src={listing.photoUrl}
                      title={listing.crop}
                      category="Vegetables"
                      alt={listing.crop}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                      <Award className="w-3 h-3" /> Grade {listing.grade}
                    </span>
                  </div>

                  <div className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                          {listing.crop}
                        </h2>
                        <p className="text-xs text-slate-500">{listing.variety || 'Standard farm variety'}</p>
                      </div>
                      <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 px-3 py-1.5 text-right">
                        <strong className="block text-base font-black text-emerald-900">{listing.quantity}</strong>
                        <span className="text-[10px] font-bold uppercase text-slate-500">{listing.unit}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 border-t border-stone-100 pt-2">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700 flex-shrink-0" />
                        <span className="truncate">
                          {listing.location?.village ? `${listing.location.village}, ` : ''}
                          {listing.location?.district}, {listing.location?.state}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-emerald-700 flex-shrink-0" />
                        Available {new Date(listing.availableFrom).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-stone-100 p-4 bg-[#FAF7F2]">
                  <span className="text-xs text-slate-600">
                    Expected: <strong className="text-slate-900">{listing.expectedPrice ? `₹${listing.expectedPrice}/${listing.unit}` : 'Negotiable'}</strong>
                  </span>
                  <Link
                    to={`/produce/${listing._id}`}
                    className="rounded-xl bg-slate-900 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProduceMarketplacePage;