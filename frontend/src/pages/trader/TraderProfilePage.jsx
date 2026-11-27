import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Building, MapPin, ShieldCheck, CheckCircle2, Save, FileText } from 'lucide-react';
import TrustScoreBadge from '../../components/TrustScoreBadge';

const TraderProfilePage = () => {
  const { user, profile, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    businessName: profile?.businessName || 'Agrawal Agro Trading Co.',
    businessType: profile?.businessType || 'Wholesaler',
    businessAddress: profile?.businessAddress || 'Plot 45, APMC Market Yard, Gultekdi',
    city: profile?.city || 'Pune',
    district: profile?.district || 'Pune',
    state: profile?.state || 'Maharashtra',
    pincode: profile?.pincode || '411037',
    gstNumber: profile?.gstNumber || '27AABCU9603R1ZM',
    panNumber: profile?.panNumber || 'AABCU9603R',
    mandiLicenseNumber: profile?.mandiLicenseNumber || 'LIC-MH-8891',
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

    const res = await updateProfile(formData);
    setSaving(false);

    if (res.success) {
      setMsg({ type: 'success', text: 'Trader business profile and license credentials updated!' });
    } else {
      setMsg({ type: 'error', text: res.message || 'Failed to update profile.' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Building className="w-6 h-6 text-emerald-600" />
            Trader Business Profile & Mandi Credentials
          </h1>
          <p className="text-xs text-slate-500">
            Verified trading credentials increase your buyer match score on farmer listings.
          </p>
        </div>

        <TrustScoreBadge score={user?.trustScore} size="md" />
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

        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Business Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Business Name</label>
              <input
                type="text"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Business Type</label>
              <select
                name="businessType"
                value={formData.businessType}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
              >
                <option>Wholesaler</option>
                <option>Exporter</option>
                <option>Retailer</option>
                <option>Food Processor</option>
                <option>Commission Agent</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Statutory Licenses & GST</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">GSTIN Number</label>
              <input
                type="text"
                name="gstNumber"
                value={formData.gstNumber}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">PAN Number</label>
              <input
                type="text"
                name="panNumber"
                value={formData.panNumber}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mandi Trade License #</label>
              <input
                type="text"
                name="mandiLicenseNumber"
                value={formData.mandiLicenseNumber}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">3. Business Address & Location</h3>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Address / Yard Location</label>
            <input
              type="text"
              name="businessAddress"
              value={formData.businessAddress}
              onChange={handleChange}
              className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Update Trader Profile'}</span>
        </button>
      </form>
    </div>
  );
};

export default TraderProfilePage;
