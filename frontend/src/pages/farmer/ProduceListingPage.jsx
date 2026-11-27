import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Mic, Sprout, X } from 'lucide-react';
import api from '../../services/api';

const initialForm = { crop: '', variety: '', quantity: '', unit: 'KG', grade: 'A', expectedPrice: '', minimumPrice: '', harvestDate: '', availableFrom: '', farmId: '', description: '', location: { village: '', taluka: '', district: '', state: '' } };

const ProduceListingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [voiceLanguage, setVoiceLanguage] = useState('mr-IN');
  const [voiceState, setVoiceState] = useState('idle');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceParsed, setVoiceParsed] = useState(null);

  useEffect(() => {
    api.get('/farms').then((response) => setFarms(response.data || [])).catch(() => {});
    if (id) api.get(`/produce/${id}`).then((response) => setForm({ ...initialForm, ...response.data, location: response.data.location || initialForm.location })).catch((error) => setMessage(error.message || 'Unable to load listing.')).finally(() => setLoading(false));
  }, [id]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const updateLocation = (field, value) => setForm((current) => ({ ...current, location: { ...current.location, [field]: value } }));

  const speakToAdd = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { setMessage('Voice input is not supported in this browser. You can enter details manually.'); return; }
    const recognition = new Recognition();
    recognition.lang = voiceLanguage;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { setVoiceState('listening'); setMessage('Listening... speak your crop, quantity, and availability.'); };
    recognition.onerror = (event) => { setVoiceState('idle'); setMessage(event.error === 'not-allowed' ? 'Microphone permission was denied. You can enter details manually.' : 'Voice input could not be understood. Please try again or enter manually.'); };
    recognition.onend = () => setVoiceState((current) => current === 'listening' ? 'idle' : current);
    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      setVoiceTranscript(transcript); setVoiceState('parsing');
      try { const response = await api.post('/voice/parse-produce', { text: transcript }); setVoiceParsed(response.data); setVoiceState('review'); }
      catch (error) { setVoiceState('idle'); setMessage(error.message || 'Voice details could not be extracted.'); }
    };
    recognition.start();
  };

  const confirmVoice = () => {
    const parsed = voiceParsed?.parsed;
    if (!parsed) return;
    setForm((current) => ({ ...current, crop: parsed.crop || current.crop, quantity: parsed.quantity || current.quantity, unit: parsed.unit || current.unit, availableFrom: parsed.availableInDays ? new Date(Date.now() + parsed.availableInDays * 86400000).toISOString().slice(0, 10) : current.availableFrom }));
    setVoiceState('confirmed'); setMessage('Voice details added to the form. Review and submit when everything is correct.');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true); setMessage('');
    try {
      const response = id ? await api.put(`/produce/${id}`, form) : await api.post('/produce', form);
      navigate('/farmer/produce');
      return response;
    } catch (error) { setMessage(error.message || 'Unable to save this produce listing.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="rounded-2xl bg-white p-12 text-center text-sm font-semibold text-slate-500">Loading listing...</div>;

  return <form onSubmit={submit} className="mx-auto max-w-4xl space-y-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><Link to="/farmer/produce" className="text-xs font-bold text-emerald-700">← My Produce</Link><h1 className="mt-1 text-2xl font-black text-slate-900"><Sprout className="mr-2 inline h-6 w-6 text-emerald-700" />{id ? 'Edit Produce' : 'Add Produce'}</h1><p className="mt-1 text-xs text-slate-500">Review all details before submitting. Your listing is not published automatically.</p></div><button type="submit" disabled={saving} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-6 text-sm font-extrabold text-white disabled:opacity-60">{saving ? 'Submitting...' : 'Submit Listing'}</button></div>{message && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">{message}</div>}
    <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6"><h2 className="sm:col-span-2 text-lg font-black text-slate-900">Produce details</h2><label><span className="label">Crop *</span><input required value={form.crop} onChange={(event) => update('crop', event.target.value)} placeholder="e.g. Onion" className="field" /></label><label><span className="label">Variety</span><input value={form.variety} onChange={(event) => update('variety', event.target.value)} className="field" /></label><label><span className="label">Quantity *</span><input required min="0.001" type="number" value={form.quantity} onChange={(event) => update('quantity', event.target.value)} className="field" /></label><label><span className="label">Unit</span><select value={form.unit} onChange={(event) => update('unit', event.target.value)} className="field bg-white"><option>KG</option><option>QUINTAL</option><option>TON</option><option>CRATE</option><option>BAG</option><option>PIECES</option></select></label><label><span className="label">Grade</span><input value={form.grade} onChange={(event) => update('grade', event.target.value)} className="field" /></label><label><span className="label">Farm (optional)</span><select value={form.farmId} onChange={(event) => update('farmId', event.target.value)} className="field bg-white"><option value="">Do not attach a farm</option>{farms.map((farm) => <option key={farm._id} value={farm._id}>{farm.farmName}</option>)}</select></label><label><span className="label">Expected price / unit</span><input min="0" type="number" value={form.expectedPrice} onChange={(event) => update('expectedPrice', event.target.value)} className="field" /></label><label><span className="label">Minimum price / unit</span><input min="0" type="number" value={form.minimumPrice} onChange={(event) => update('minimumPrice', event.target.value)} className="field" /></label><label><span className="label"><Calendar className="mr-1 inline h-3.5 w-3.5" />Harvest date</span><input type="date" value={form.harvestDate ? form.harvestDate.slice(0, 10) : ''} onChange={(event) => update('harvestDate', event.target.value)} className="field" /></label><label><span className="label">Available from *</span><input required type="date" value={form.availableFrom ? form.availableFrom.slice(0, 10) : ''} onChange={(event) => update('availableFrom', event.target.value)} className="field" /></label><label className="sm:col-span-2"><span className="label">Description</span><textarea rows="3" value={form.description} onChange={(event) => update('description', event.target.value)} className="field" /></label></section>
    <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6"><h2 className="sm:col-span-2 text-lg font-black text-slate-900">Approximate listing location</h2>{['village', 'taluka', 'district', 'state'].map((field) => <label key={field}><span className="label capitalize">{field}</span><input required={field === 'district' || field === 'state'} value={form.location[field] || ''} onChange={(event) => updateLocation(field, event.target.value)} className="field" /></label>)}<p className="sm:col-span-2 text-xs text-slate-500">Buyers see village, taluka, district, and state only. Exact farm coordinates are never shown in this marketplace feed.</p></section>
    <section className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-lg font-black text-slate-900">🎤 Speak to Add Produce</h2><p className="text-xs text-slate-600">We will show what we understood. Nothing is saved until you confirm and submit.</p></div><select value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value)} className="min-h-10 rounded-lg border border-emerald-200 bg-white px-3 text-xs font-bold"><option value="mr-IN">Marathi</option><option value="hi-IN">Hindi</option><option value="en-IN">English</option></select></div><button type="button" onClick={speakToAdd} disabled={voiceState === 'listening' || voiceState === 'parsing'} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-extrabold text-white disabled:opacity-60"><Mic className="h-5 w-5" />{voiceState === 'listening' ? 'Listening...' : voiceState === 'parsing' ? 'Understanding...' : 'Speak to Add Produce'}</button>{voiceTranscript && <div className="rounded-xl bg-white p-3 text-sm text-slate-700"><span className="block text-xs font-bold uppercase text-slate-400">You said</span>{voiceTranscript}</div>}{voiceParsed && <div className="rounded-xl border border-emerald-200 bg-white p-4"><div className="flex items-center justify-between"><h3 className="font-black text-slate-900">We understood</h3><button type="button" onClick={() => { setVoiceParsed(null); setVoiceState('idle'); }} aria-label="Dismiss voice result" className="text-slate-400"><X className="h-4 w-4" /></button></div><p className="mt-2 text-sm text-slate-700">Crop: <strong>{voiceParsed.parsed.crop || 'Not clear'}</strong> • Quantity: <strong>{voiceParsed.parsed.quantity || 'Not clear'} {voiceParsed.parsed.unit}</strong> • Available: <strong>{voiceParsed.parsed.availableInDays ? `${voiceParsed.parsed.availableInDays} days` : 'Not clear'}</strong></p>{voiceParsed.missing?.length > 0 && <p className="mt-2 text-xs font-bold text-amber-700">Please fill missing details manually.</p>}<button type="button" onClick={confirmVoice} disabled={voiceParsed.missing?.length > 0} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white disabled:opacity-40"><CheckCircle2 className="h-4 w-4" /> Use These Details</button></div>}</section>
  </form>;
};

export default ProduceListingPage;