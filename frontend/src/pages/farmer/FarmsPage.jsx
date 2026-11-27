import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Pencil, Plus, Sprout, Trash2 } from 'lucide-react';
import api from '../../services/api';

const FarmsPage = () => {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadFarms = async () => {
    try {
      const response = await api.get('/farms');
      setFarms(response.data || []);
    } catch (error) {
      setMessage(error.message || 'Unable to load your farms.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadFarms(); }, []);

  const deleteFarm = async (farmId) => {
    if (!window.confirm('Delete this farm? This action cannot be undone.')) return;
    try {
      await api.delete(`/farms/${farmId}`);
      setFarms((current) => current.filter((farm) => farm._id !== farmId));
    } catch (error) {
      setMessage(error.message || 'Unable to delete this farm.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Farmer tools</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">🌾 My Farm</h1>
          <p className="mt-1 text-sm text-slate-500">Measure and manage your fields using real GPS boundaries.</p>
        </div>
        <Link to="/farms/new" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-800">
          <Plus className="h-5 w-5" /> Add New Farm
        </Link>
      </div>

      {message && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">{message}</div>}
      {loading ? (
        <div className="rounded-2xl bg-white p-12 text-center text-sm font-semibold text-slate-500">Loading your farms...</div>
      ) : farms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/50 p-10 text-center">
          <Sprout className="mx-auto h-10 w-10 text-emerald-700" />
          <h2 className="mt-3 text-lg font-black text-slate-900">No farms added yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">Add your first field, mark its boundary, and keep its crop details in one place.</p>
          <Link to="/farms/new" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white">Measure My First Farm</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {farms.map((farm) => (
            <article key={farm._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {farm.photoUrl ? <img src={farm.photoUrl} alt="Farm" className="h-36 w-full object-cover" /> : <div className="h-3 bg-emerald-700" />}
              <div className="space-y-4 p-5">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{farm.farmName}</h2>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> {farm.location.latitude.toFixed(5)}, {farm.location.longitude.toFixed(5)}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-xl bg-emerald-50 p-3"><span className="block text-xs text-slate-500">Area</span><strong className="text-emerald-800">{farm.areaAcres.toFixed(2)} acres</strong></div>
                  <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Crop</span><strong className="text-slate-800">{farm.currentCrop || 'Not added'}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Irrigation</span><strong className="text-slate-800">{farm.irrigationType || 'Not added'}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Soil</span><strong className="text-slate-800">{farm.soilType || 'Not added'}</strong></div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Link to={`/farms/${farm._id}`} className="col-span-2 inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-emerald-700 px-2 text-xs font-bold text-white"><MapPin className="h-4 w-4" /> View Map</Link>
                  <Link to={`/farms/${farm._id}/edit`} aria-label="Edit farm" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"><Pencil className="h-4 w-4" /></Link>
                  <button onClick={() => deleteFarm(farm._id)} aria-label="Delete farm" className="col-span-3 inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Delete Farm</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default FarmsPage;