import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Building, ShieldCheck, CheckCircle2, Save, FileText, MapPin, Package, Award } from 'lucide-react';
import TrustScoreBadge from '../../components/TrustScoreBadge';

const BuyerProfilePage = () => {
  const { user, profile, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    businessName: profile?.businessName || 'Sahyadri Agro Commodities Pvt Ltd',
    ownerName: profile?.ownerName || user?.name || '',
    buyerCategory: profile?.buyerCategory || profile?.businessType || 'Wholesale Trader',
    gstin: profile?.gstin || '27AABCS1429B1Z8',
    mandiLicenseNumber: profile?.mandiLicenseNumber || 'APMC/NSK/2023/8892',
    mandiYard: profile?.mandiYard || 'Nashik APMC Main Yard',
    district: profile?.district || 'Nashik',
    state: profile?.state || 'Maharashtra',
    preferredCrops: Array.isArray(profile?.preferredCrops)
      ? profile.preferredCrops.join(', ')
      : 'Onion, Tomato, Wheat, Grapes, Soybeans',
    requiredQuantityMonthly: profile?.requiredQuantityMonthly || '500 Quintals',
    preferredQualityGrade: profile?.preferredQualityGrade || 'Grade A',
    serviceRadiusKm: profile?.serviceRadiusKm || 150,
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

    const crops = formData.preferredCrops
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateProfile({
      name: formData.name,
      email: formData.email,
      businessName: formData.businessName,
      ownerName: formData.ownerName,
      buyerCategory: formData.buyerCategory,
      businessType: formData.buyerCategory,
      gstin: formData.gstin,
      mandiLicenseNumber: formData.mandiLicenseNumber,
      mandiYard: formData.mandiYard,
      district: formData.district,
      state: formData.state,
      preferredCrops: crops,
      requiredQuantityMonthly: formData.requiredQuantityMonthly,
      preferredQualityGrade: formData.preferredQualityGrade,
      serviceRadiusKm: Number(formData.serviceRadiusKm),
    });

    setSaving(false);
    if (res.success) {
      setMsg({ type: 'success', text: 'Buyer business profile and procurement preferences updated!' });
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
            <Building className="w-6 h-6 text-amber-600" />
            Buyer Business Profile & Mandi Credentials
          </h1>
          <p className="text-xs text-slate-500">
            Maintain your GSTIN, APMC Mandi License, buying categories, and service logistics radius.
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
            {verificationStatus === 'VERIFIED' ? 'Verified Business Buyer' : 'Verification Under Review'}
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

        {/* 1. Business & Authorized Person */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Commercial Entity Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Company / Firm Trade Name</label>
              <input
                type="text"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Owner / Authorized Signatory Name</label>
              <input
                type="text"
                name="ownerName"
                value={formData.ownerName}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Buyer Category</label>
              <select
                name="buyerCategory"
                value={formData.buyerCategory}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
              >
                <option value="Wholesale Trader">Wholesale Trader / Commission Agent</option>
                <option value="Food Processing Enterprise">Food Processing Enterprise / Mill</option>
                <option value="Retail Supermarket Chain">Retail Supermarket Chain</option>
                <option value="Agricultural Exporter">Agricultural Exporter</option>
                <option value="Institutional Buyer">Institutional / Hospitality Buyer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Registered Contact Mobile (Login ID)</label>
              <input
                type="text"
                disabled
                value={user?.mobile || ''}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-500 font-bold"
              />
            </div>
          </div>
        </div>

        {/* 2. Statutory & Licensing Details */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-amber-600" />
            2. Statutory Regulatory Licenses
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">GSTIN (15-digit number)</label>
              <input
                type="text"
                name="gstin"
                value={formData.gstin}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono uppercase font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mandi APMC License Number</label>
              <input
                type="text"
                name="mandiLicenseNumber"
                value={formData.mandiLicenseNumber}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono uppercase font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Primary APMC Mandi Yard</label>
              <input
                type="text"
                name="mandiYard"
                value={formData.mandiYard}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Operating District & State</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  placeholder="District"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
                />
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="State"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Procurement Criteria & Logistics Radius */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Package className="w-4 h-4 text-amber-600" />
            3. Procurement Demand & Match Parameters
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Produce Varieties</label>
              <input
                type="text"
                name="preferredCrops"
                value={formData.preferredCrops}
                onChange={handleChange}
                placeholder="e.g. Onion, Tomato, Wheat"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Quality Grade</label>
              <select
                name="preferredQualityGrade"
                value={formData.preferredQualityGrade}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
              >
                <option value="Grade A">Grade A (Premium)</option>
                <option value="Grade B">Grade B (Standard Commercial)</option>
                <option value="Export Quality">Export Grade Quality</option>
                <option value="Any Grade">Any Market Grade</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Service Pickup Radius (km)</label>
              <input
                type="number"
                name="serviceRadiusKm"
                value={formData.serviceRadiusKm}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md shadow-amber-500/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Buyer Profile...' : 'Save & Update Buyer Profile'}</span>
        </button>
      </form>
    </div>
  );
};

export default BuyerProfilePage;
