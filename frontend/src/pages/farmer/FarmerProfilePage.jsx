import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { User, MapPin, Building, ShieldCheck, CheckCircle2, Globe, Save, Award, Sprout, Droplets, Landmark } from 'lucide-react';
import TrustScoreBadge from '../../components/TrustScoreBadge';

const FarmerProfilePage = () => {
  const { user, profile, updateProfile } = useAuth();
  const { language, setLanguage } = useLanguage();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    village: profile?.village || 'Pimpalgaon',
    taluka: profile?.taluka || 'Niphad',
    district: profile?.district || 'Nashik',
    state: profile?.state || 'Maharashtra',
    landAreaAcres: profile?.landAreaAcres || '5.5',
    soilType: profile?.soilType || 'Black Loamy Soil',
    farmingExperienceYears: profile?.farmingExperienceYears || 12,
    cropVarieties: Array.isArray(profile?.cropVarieties) ? profile.cropVarieties.join(', ') : 'Nashik Red Onion, Sharbati Wheat, Desi Tomato',
    irrigationType: profile?.irrigationType || 'Drip Irrigation',
    farmingType: profile?.farmingType || 'Organic Certified',
    fpoMembership: profile?.fpoMembership || 'Sahyadri Farmers Producer Co.',
    preferredLanguage: user?.preferredLanguage || language,
    accountNumber: profile?.bankDetails?.accountNumber || '91880011223344',
    ifscCode: profile?.bankDetails?.ifscCode || 'HDFC0001234',
    bankName: profile?.bankDetails?.bankName || 'HDFC Bank, Agri Branch',
    upiId: profile?.bankDetails?.upiId || `${user?.mobile}@upi`,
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

    const varieties = formData.cropVarieties
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateProfile({
      name: formData.name,
      email: formData.email,
      preferredLanguage: formData.preferredLanguage,
      village: formData.village,
      taluka: formData.taluka,
      district: formData.district,
      state: formData.state,
      landAreaAcres: Number(formData.landAreaAcres),
      soilType: formData.soilType,
      farmingExperienceYears: Number(formData.farmingExperienceYears),
      cropVarieties: varieties,
      irrigationType: formData.irrigationType,
      farmingType: formData.farmingType,
      fpoMembership: formData.fpoMembership,
      bankDetails: {
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode,
        bankName: formData.bankName,
        upiId: formData.upiId,
      },
    });

    setSaving(false);
    if (res.success) {
      setLanguage(formData.preferredLanguage);
      setMsg({ type: 'success', text: 'Farm profile and bank account details updated successfully!' });
    } else {
      setMsg({ type: 'error', text: res.message || 'Failed to update profile.' });
    }
  };

  const verificationStatus = profile?.verificationStatus || (user?.isVerified ? 'VERIFIED' : 'PENDING');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <User className="w-6 h-6 text-emerald-600" />
            Farmer Identity & Agricultural Profile
          </h1>
          <p className="text-xs text-slate-500">
            Keep your farm agronomy, crop varieties, FPO affiliations, and direct DBT payout credentials updated.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${
              verificationStatus === 'VERIFIED'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-amber-50 text-amber-800 border-amber-300'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            {verificationStatus === 'VERIFIED' ? 'Verified Farmer Account' : 'Verification Under Review'}
          </span>
          <TrustScoreBadge score={user?.trustScore} size="md" />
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

        {/* Basic Credentials */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Personal Details</h3>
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

        {/* Location & Land */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Farm Location & Land Size</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Village</label>
              <input
                type="text"
                name="village"
                value={formData.village}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Taluka</label>
              <input
                type="text"
                name="taluka"
                value={formData.taluka}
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
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Land (Acres)</label>
              <input
                type="number"
                step="0.5"
                name="landAreaAcres"
                value={formData.landAreaAcres}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          </div>
        </div>

        {/* Agronomy & Agricultural Profile */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sprout className="w-4 h-4 text-emerald-600" />
            3. Agricultural Specialization & Practices
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Farming Experience (Years)</label>
              <input
                type="number"
                name="farmingExperienceYears"
                value={formData.farmingExperienceYears}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Farming Practice Type</label>
              <select
                name="farmingType"
                value={formData.farmingType}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
              >
                <option value="Organic Certified">Organic Certified</option>
                <option value="Natural Farming">Natural Farming (ZBNF)</option>
                <option value="Conventional">Conventional</option>
                <option value="Hydroponic / Protected">Hydroponic / Greenhouse</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Irrigation System</label>
              <select
                name="irrigationType"
                value={formData.irrigationType}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
              >
                <option value="Drip Irrigation">Drip Irrigation</option>
                <option value="Sprinkler">Sprinkler Irrigation</option>
                <option value="Canal / River">Canal / River</option>
                <option value="Borewell">Borewell</option>
                <option value="Rainfed">Rainfed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Primary Crop Varieties Grown (Comma separated)</label>
              <input
                type="text"
                name="cropVarieties"
                value={formData.cropVarieties}
                onChange={handleChange}
                placeholder="e.g. Nashik Red Onion, Desi Tomato, Sharbati Wheat"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">FPO / SHG Affiliation</label>
              <input
                type="text"
                name="fpoMembership"
                value={formData.fpoMembership}
                onChange={handleChange}
                placeholder="e.g. Sahyadri Farmers Producer Co."
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
          </div>
        </div>

        {/* Bank & DBT Settlement Details */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Landmark className="w-4 h-4 text-emerald-600" />
            4. Direct DBT Bank & Escrow Payout Account
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bank Account Number</label>
              <input
                type="text"
                name="accountNumber"
                value={formData.accountNumber}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">IFSC Code</label>
              <input
                type="text"
                name="ifscCode"
                value={formData.ifscCode}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono uppercase font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bank Name & Branch</label>
              <input
                type="text"
                name="bankName"
                value={formData.bankName}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">UPI ID for Escrow Payouts</label>
              <input
                type="text"
                name="upiId"
                value={formData.upiId}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* UI Language Selection */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-emerald-600" />
            5. Multilingual Language Preference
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
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Agricultural Profile...' : 'Save & Update Farmer Profile'}</span>
        </button>
      </form>
    </div>
  );
};

export default FarmerProfilePage;

