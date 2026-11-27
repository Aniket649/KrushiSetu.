import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { User, MapPin, CheckCircle2, Globe, Save, ShoppingBag } from 'lucide-react';

const CustomerProfilePage = () => {
  const { user, profile, updateProfile } = useAuth();
  const { language, setLanguage } = useLanguage();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    tag: profile?.savedAddresses?.[0]?.tag || 'Home',
    street: profile?.savedAddresses?.[0]?.street || 'Flat 402, Green Valley Apartments',
    city: profile?.savedAddresses?.[0]?.city || 'Nashik',
    district: profile?.savedAddresses?.[0]?.district || 'Nashik',
    state: profile?.savedAddresses?.[0]?.state || 'Maharashtra',
    pincode: profile?.savedAddresses?.[0]?.pincode || '422001',
    preferredLanguage: user?.preferredLanguage || language,
  });

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    const res = await updateProfile({
      name: formData.name,
      email: formData.email,
      preferredLanguage: formData.preferredLanguage,
      savedAddresses: [
        {
          tag: formData.tag,
          street: formData.street,
          city: formData.city,
          district: formData.district,
          state: formData.state,
          pincode: formData.pincode,
          isDefault: true,
        },
      ],
    });

    setSaving(false);
    if (res.success) {
      setLanguage(formData.preferredLanguage);
      setMsg({ type: 'success', text: 'Customer delivery profile updated successfully!' });
    } else {
      setMsg({ type: 'error', text: res.message || 'Failed to update profile.' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <User className="w-6 h-6 text-teal-600" />
            Customer Delivery Profile
          </h1>
          <p className="text-xs text-slate-500">
            Manage your recipient details, primary delivery address, and language settings.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {msg.text && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              msg.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : '⚠️'}
            <span>{msg.text}</span>
          </div>
        )}

        {/* Personal Details */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Customer Contact</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number (Login ID)</label>
              <input
                type="text"
                disabled
                value={user?.mobile || ''}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-500 font-bold"
              />
            </div>
          </div>
        </div>

        {/* Primary Delivery Address */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-teal-600" />
            2. Primary Delivery Shipping Address
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1">Address Line / Flat / Building</label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* UI Language Selection */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-teal-600" />
            3. Multilingual Interface Preference
          </h3>
          <select
            name="preferredLanguage"
            value={formData.preferredLanguage}
            onChange={handleChange}
            className="p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-bold"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="mr">मराठी (Marathi)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Profile...' : 'Save Delivery Profile'}</span>
        </button>
      </form>
    </div>
  );
};

export default CustomerProfilePage;
