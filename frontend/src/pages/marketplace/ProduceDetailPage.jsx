import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, MapPin, Sprout, Award, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import AgriCropImage from '../../components/AgriCropImage';

const ProduceDetailPage = () => {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api
      .get(`/produce/${id}`)
      .then((response) => setListing(response.data))
      .catch((error) => setMessage(error.message || 'Listing not found.'));
  }, [id]);

  if (!listing) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] p-12 text-center text-sm font-semibold text-slate-500">
        {message || 'Loading produce details...'}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to="/marketplace/produce"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Fresh Produce</span>
        </Link>

        <section className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-sm">
          {/* Hero Crop Image */}
          <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-stone-100">
            <AgriCropImage
              src={listing.photoUrl}
              title={listing.crop}
              category="Vegetables"
              alt={`${listing.crop} produce`}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <span className="bg-emerald-700 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow">
                <Award className="w-3.5 h-3.5" /> Grade {listing.grade}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
                  <Sprout className="h-7 w-7 text-emerald-700" />
                  <span>{listing.crop}</span>
                </h1>
                <p className="mt-1 text-sm text-slate-500">{listing.variety || 'Standard farm variety'}</p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 px-4 py-3 text-right">
                <strong className="block text-2xl font-black text-emerald-900">{listing.quantity}</strong>
                <span className="text-xs font-bold uppercase text-slate-500">{listing.unit} Available</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-4 text-sm text-slate-700 space-y-1">
                <MapPin className="h-5 w-5 text-emerald-700" />
                <strong className="block font-bold text-slate-900">Farm Location</strong>
                <p className="text-xs text-slate-600">
                  {listing.location?.village && `${listing.location.village}, `}
                  {listing.location?.district}, {listing.location?.state}
                </p>
              </div>

              <div className="rounded-xl bg-[#FAF7F2] border border-stone-200 p-4 text-sm text-slate-700 space-y-1">
                <Calendar className="h-5 w-5 text-emerald-700" />
                <strong className="block font-bold text-slate-900">Availability Date</strong>
                <p className="text-xs text-slate-600">
                  Available from {new Date(listing.availableFrom).toLocaleDateString()}
                </p>
              </div>
            </div>

            {listing.description && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Crop Details</h3>
                <p className="text-sm leading-6 text-slate-700 bg-stone-50 p-4 rounded-xl border border-stone-200">
                  {listing.description}
                </p>
              </div>
            )}

            <div className="border-t border-stone-200 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-slate-500 block">Expected Floor Price</span>
                <strong className="text-xl font-black text-slate-900">
                  {listing.expectedPrice ? `₹${listing.expectedPrice}/${listing.unit}` : 'Discuss with farmer'}
                </strong>
              </div>

              <a
                href="tel:18001801551"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm"
              >
                Connect via Kisan Mandi Desk
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProduceDetailPage;