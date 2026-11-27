import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MapPin, Pencil, Sprout, Trash2, Waves } from 'lucide-react';
import api from '../../services/api';
import FarmMap from '../../components/farms/FarmMap';

const FarmDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [farm, setFarm] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => { api.get(`/farms/${id}`).then((response) => setFarm(response.data)).catch((error) => setMessage(error.message || 'Unable to load farm.')); }, [id]);

  const deleteFarm = async () => {
    if (!window.confirm('Delete this farm? This action cannot be undone.')) return;
    try { await api.delete(`/farms/${id}`); navigate('/farms'); } catch (error) { setMessage(error.message || 'Unable to delete this farm.'); }
  };

  if (!farm) return <div className="rounded-2xl bg-white p-12 text-center text-sm font-semibold text-slate-500">{message || 'Loading farm...'}</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><Link to="/farms" className="text-xs font-bold text-emerald-700">← My Farm</Link><h1 className="mt-1 text-2xl font-black text-slate-900">🌾 {farm.farmName}</h1></div><div className="flex gap-2"><Link to={`/farms/${id}/edit`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700"><Pencil className="h-4 w-4" /> Edit</Link><button onClick={deleteFarm} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-200 px-4 text-sm font-bold text-rose-700"><Trash2 className="h-4 w-4" /> Delete</button></div></div>
      {message && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">{message}</div>}
      <FarmMap boundary={farm.boundary} onBoundaryChange={() => {}} center={[farm.location.latitude, farm.location.longitude]} gpsPath={[]} mode="view" />
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4"><span className="text-xs text-slate-500">Farm Area</span><strong className="mt-1 block text-2xl font-black text-emerald-800">{farm.areaAcres.toFixed(2)} acres</strong><span className="text-xs text-slate-600">{farm.areaHectares.toFixed(2)} hectares</span></div><div className="rounded-2xl border border-slate-200 bg-white p-4"><Sprout className="h-5 w-5 text-emerald-700" /><span className="mt-2 block text-xs text-slate-500">Current crop</span><strong className="block text-base text-slate-900">{farm.currentCrop || 'Not added'}</strong></div><div className="rounded-2xl border border-slate-200 bg-white p-4"><Waves className="h-5 w-5 text-blue-700" /><span className="mt-2 block text-xs text-slate-500">Irrigation</span><strong className="block text-base text-slate-900">{farm.irrigationType || 'Not added'}</strong></div><div className="rounded-2xl border border-slate-200 bg-white p-4"><MapPin className="h-5 w-5 text-rose-700" /><span className="mt-2 block text-xs text-slate-500">Coordinates</span><strong className="block text-xs text-slate-900">{farm.location.latitude.toFixed(6)}, {farm.location.longitude.toFixed(6)}</strong></div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-black text-slate-900">Farm Information</h2><dl className="mt-4 grid gap-4 sm:grid-cols-3"><div><dt className="text-xs text-slate-500">Soil type</dt><dd className="font-bold text-slate-800">{farm.soilType || 'Not added'}</dd></div><div><dt className="text-xs text-slate-500">Previous crop</dt><dd className="font-bold text-slate-800">{farm.previousCrop || 'Not added'}</dd></div><div><dt className="text-xs text-slate-500">Square metres</dt><dd className="font-bold text-slate-800">{farm.areaSqMeters.toFixed(2)}</dd></div></dl></section>
    </div>
  );
};

export default FarmDetailsPage;