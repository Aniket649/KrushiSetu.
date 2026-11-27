import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import area from '@turf/area';
import { LocateFixed, MapPin, RotateCcw, Search, SquarePen, StopCircle } from 'lucide-react';
import api from '../../services/api';
import FarmMap from '../../components/farms/FarmMap';

const EMPTY_FORM = { farmName: '', soilType: '', currentCrop: '', previousCrop: '', irrigationType: '', areaUnit: 'acres', photoUrl: '' };
const INDIA_CENTER = [20.5937, 78.9629];

const pointDistance = (first, second) => {
  const earthRadius = 6371000;
  const radians = (value) => (value * Math.PI) / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const a = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(radians(first.latitude)) * Math.cos(radians(second.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const calculateArea = (boundary) => {
  if (boundary.length < 3) return 0;
  const coordinates = boundary.map((point) => [point.longitude, point.latitude]);
  coordinates.push(coordinates[0]);
  return area({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [coordinates] } });
};

const formatError = (error) => error?.message || error?.response?.data?.message || 'Something went wrong. Please try again.';

const FarmEditorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [boundary, setBoundary] = useState([]);
  const [gpsPath, setGpsPath] = useState([]);
  const [location, setLocation] = useState(null);
  const [center, setCenter] = useState(INDIA_CENTER);
  const [gpsPosition, setGpsPosition] = useState(null);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [mode, setMode] = useState('idle');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const watchId = useRef(null);

  const areaSqMeters = useMemo(() => calculateArea(boundary), [boundary]);
  const areaValues = {
    areaSqMeters,
    areaAcres: areaSqMeters / 4046.8564224,
    areaHectares: areaSqMeters / 10000,
    areaGuntha: areaSqMeters / 101.17141056,
  };

  useEffect(() => {
    if (!isEditing) return undefined;
    api.get(`/farms/${id}`).then((response) => {
      const farm = response.data;
      setForm({ farmName: farm.farmName || '', soilType: farm.soilType || '', currentCrop: farm.currentCrop || '', previousCrop: farm.previousCrop || '', irrigationType: farm.irrigationType || '', areaUnit: farm.areaUnit || 'acres', photoUrl: farm.photoUrl || '' });
      setBoundary(farm.boundary || []);
      setLocation(farm.location);
      setCenter([farm.location.latitude, farm.location.longitude]);
    }).catch((error) => setMessage(formatError(error))).finally(() => setLoading(false));
    return () => { if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current); };
  }, [id, isEditing]);

  useEffect(() => () => {
    if (watchId.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId.current);
  }, []);

  const handlePosition = (position) => {
    const next = { latitude: position.coords.latitude, longitude: position.coords.longitude };
    setGpsPosition(next);
    setGpsAccuracy(position.coords.accuracy);
    setCenter([next.latitude, next.longitude]);
    setLocation(next);
    setGpsPath((current) => {
      const last = current[current.length - 1];
      if (last && pointDistance(last, next) < 3) return current;
      return [...current, next];
    });
  };

  const handleGpsError = (error) => {
    const errors = { 1: 'GPS permission is required to automatically measure your farm.', 2: 'GPS is unavailable. Please move to an open area and try again.', 3: 'GPS took too long to respond. Please try again.' };
    setMessage(errors[error.code] || 'Unable to read your GPS location.');
    setMode('idle');
  };

  const useGps = () => {
    if (!navigator.geolocation) { setMessage('This browser does not support GPS location.'); return; }
    setMessage('Requesting GPS location. Keep location permission enabled.');
    setGpsPath([]);
    setMode('gps');
    navigator.geolocation.getCurrentPosition((position) => {
      handlePosition(position);
      watchId.current = navigator.geolocation.watchPosition(handlePosition, handleGpsError, { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 });
      setMessage('Walk around the farm boundary. GPS points are added as you move.');
    }, handleGpsError, { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 });
  };

  const finishGps = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    if (gpsPath.length < 3) { setMessage('Please record at least 3 GPS points before finishing the boundary.'); return; }
    setBoundary(gpsPath);
    setMode('idle');
    setMessage('GPS boundary closed. Review the points and area before saving.');
  };

  const addManualPoint = (point) => {
    setBoundary((current) => [...current, { latitude: point[0], longitude: point[1] }]);
    setLocation((current) => current || { latitude: point[0], longitude: point[1] });
    setCenter(point);
  };

  const startManual = () => {
    if (watchId.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId.current);
    setGpsPath([]);
    setMode('manual');
    setMessage('Tap around your farm on the map. You can drag points to adjust them.');
  };

  const searchLocation = async (event) => {
    event.preventDefault();
    if (!searchText.trim()) return;
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(searchText.trim())}`);
      const results = await response.json();
      if (!results[0]) { setMessage('Location not found. Try a village, town, or district name.'); return; }
      const next = [Number(results[0].lat), Number(results[0].lon)];
      setCenter(next);
      setLocation({ latitude: next[0], longitude: next[1] });
      setMessage(`Map moved to ${results[0].display_name}.`);
    } catch (error) { setMessage('Location search is unavailable right now.'); }
  };

  const resetBoundary = () => {
    setBoundary([]);
    setGpsPath([]);
    setMode('idle');
    setMessage('Boundary cleared. Choose GPS or manual drawing to start again.');
  };

  const saveFarm = async (event) => {
    event.preventDefault();
    if (!form.farmName.trim()) { setMessage('Please enter a farm name.'); return; }
    if (!location || boundary.length < 3 || areaSqMeters < 1) { setMessage('Add at least 3 valid boundary points and review the calculated area before saving.'); return; }
    setSaving(true);
    try {
      const payload = { ...form, location, boundary };
      const response = isEditing ? await api.put(`/farms/${id}`, payload) : await api.post('/farms', payload);
      navigate(`/farms/${response.data._id}`);
    } catch (error) { setMessage(formatError(error)); } finally { setSaving(false); }
  };

  if (loading) return <div className="rounded-2xl bg-white p-12 text-center text-sm font-semibold text-slate-500">Loading farm...</div>;

  return (
    <form onSubmit={saveFarm} className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div><Link to="/farms" className="text-xs font-bold text-emerald-700">← My Farm</Link><h1 className="mt-1 text-2xl font-black text-slate-900">{isEditing ? 'Edit Farm' : 'Add New Farm'}</h1></div>
        <button type="submit" disabled={saving} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-6 text-sm font-extrabold text-white disabled:opacity-60">{saving ? 'Saving...' : '💾 Save Farm'}</button>
      </div>
      {message && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">{message}</div>}

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6">
        <label className="sm:col-span-2"><span className="mb-1 block text-xs font-bold text-slate-600">Farm name *</span><input value={form.farmName} onChange={(event) => setForm({ ...form, farmName: event.target.value })} placeholder="e.g. Shivaji Farm" className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" /></label>
        {['soilType', 'currentCrop', 'previousCrop', 'irrigationType'].map((field) => <label key={field}><span className="mb-1 block text-xs font-bold capitalize text-slate-600">{field.replace(/([A-Z])/g, ' $1')}</span><input value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" /></label>)}
        <label><span className="mb-1 block text-xs font-bold text-slate-600">Area display unit</span><select value={form.areaUnit} onChange={(event) => setForm({ ...form, areaUnit: event.target.value })} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm"><option value="acres">Acres</option><option value="hectares">Hectares</option><option value="guntha">Guntha</option><option value="square_meters">Square meters</option></select></label>
        <label><span className="mb-1 block text-xs font-bold text-slate-600">Farm photo URL (optional)</span><input type="url" value={form.photoUrl} onChange={(event) => setForm({ ...form, photoUrl: event.target.value })} placeholder="https://..." className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-sm" /></label>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div><h2 className="text-lg font-black text-slate-900">Mark Farm Boundary</h2><p className="mt-1 text-xs text-slate-500">Measurements are estimates and depend on your device GPS accuracy.</p></div>
        <div className="flex gap-2"><input value={searchText} onChange={(event) => setSearchText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') searchLocation(event); }} placeholder="Search village, town, or district" className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 text-sm" /><button type="button" onClick={searchLocation} aria-label="Search location" className="inline-flex min-h-11 w-12 items-center justify-center rounded-xl bg-slate-800 text-white"><Search className="h-5 w-5" /></button></div>
        <div className="grid gap-2 sm:grid-cols-3"><button type="button" onClick={useGps} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm font-extrabold text-white"><LocateFixed className="h-5 w-5" /> Use My GPS</button><button type="button" onClick={startManual} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-emerald-700 px-3 text-sm font-extrabold text-emerald-800"><SquarePen className="h-5 w-5" /> Draw Boundary</button><button type="button" onClick={resetBoundary} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-bold text-slate-700"><RotateCcw className="h-5 w-5" /> Restart</button></div>
        {mode === 'gps' && <button type="button" onClick={finishGps} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-extrabold text-white"><StopCircle className="h-5 w-5" /> Finish Farm Boundary</button>}
        {gpsAccuracy !== null && <p className={`text-xs font-bold ${gpsAccuracy > 30 ? 'text-amber-700' : 'text-emerald-700'}`}>GPS Accuracy: ±{Math.round(gpsAccuracy)} meters</p>}
        <FarmMap boundary={boundary} onBoundaryChange={setBoundary} center={center} gpsPosition={gpsPosition} gpsPath={gpsPath} mode={mode} onMapPoint={addManualPoint} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-xl bg-emerald-50 p-3"><span className="block text-xs text-slate-500">Points</span><strong className="text-lg text-emerald-800">{boundary.length}</strong></div><div className="rounded-xl bg-emerald-50 p-3"><span className="block text-xs text-slate-500">Sq. metres</span><strong className="text-lg text-emerald-800">{areaValues.areaSqMeters.toFixed(2)}</strong></div><div className="rounded-xl bg-emerald-50 p-3"><span className="block text-xs text-slate-500">Acres</span><strong className="text-lg text-emerald-800">{areaValues.areaAcres.toFixed(2)}</strong></div><div className="rounded-xl bg-emerald-50 p-3"><span className="block text-xs text-slate-500">Hectares</span><strong className="text-lg text-emerald-800">{areaValues.areaHectares.toFixed(2)}</strong></div></div>
        {location && <p className="flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> Farm location: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</p>}
      </section>
    </form>
  );
};

export default FarmEditorPage;