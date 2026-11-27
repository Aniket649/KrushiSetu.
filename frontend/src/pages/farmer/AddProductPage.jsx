import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout,
  Upload,
  Calendar,
  IndianRupee,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';

const AddProductPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Vegetables',
    variety: '',
    description: '',
    quantity: '',
    unit: 'KG',
    expectedPrice: '',
    minBidPrice: '',
    qualityGrade: 'A+',
    organicCertified: false,
    harvestDate: new Date().toISOString().split('T')[0],
    village: 'Pimpalgaon',
    taluka: 'Niphad',
    district: 'Nashik',
    state: 'Maharashtra',
    sellingMethod: 'AUCTION',
    bidDurationHours: '48',
  });

  const [images, setImages] = useState([
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80',
  ]);
  const [imageInput, setImageInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleAddImageUrl = () => {
    if (imageInput.trim()) {
      setImages([...images, imageInput.trim()]);
      setImageInput('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await api.post('/farmers/products', {
        ...formData,
        images,
      });

      if (res.success) {
        setSuccess('Produce lot listed successfully and submitted for admin verification!');
        setTimeout(() => {
          navigate('/farmer/my-products');
        }, 1200);
      }
    } catch (err) {
      setError(err.message || 'Failed to list product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <Sprout className="w-6 h-6 text-emerald-600" />
          List New Agricultural Produce Lot
        </h1>
        <p className="text-xs text-slate-500">
          Submit your harvest lot for admin quality verification and start accepting competitive trader bids.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Basic Produce Details */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            1. Crop & Category Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Produce Title</label>
              <input
                type="text"
                required
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Farm Fresh Hybrid Tomato (Grade A+)"
                className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs bg-white font-medium"
              >
                <option>Vegetables</option>
                <option>Fruits</option>
                <option>Grains</option>
                <option>Pulses</option>
                <option>Spices</option>
                <option>Agricultural Products</option>
                <option>Seeds</option>
                <option>Fertilizers</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Crop Variety</label>
              <input
                type="text"
                name="variety"
                value={formData.variety}
                onChange={handleChange}
                placeholder="e.g. Abhinav 1057 / Sharbati"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Quality Grade</label>
              <select
                name="qualityGrade"
                value={formData.qualityGrade}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-semibold text-emerald-700"
              >
                <option value="A+">Grade A+ (Premium Export)</option>
                <option value="A">Grade A (Standard Market)</option>
                <option value="B">Grade B (Commercial)</option>
                <option value="C">Grade C (Processing/Juicing)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Harvest Date</label>
              <input
                type="date"
                required
                name="harvestDate"
                value={formData.harvestDate}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Produce Description</label>
            <textarea
              rows="3"
              required
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe color, firmness, packaging crates, moisture content, and storage conditions..."
              className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            ></textarea>
          </div>
        </div>

        {/* Pricing & Quantity */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            2. Lot Size & Bidding Parameters
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Quantity</label>
              <input
                type="number"
                required
                min="1"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="e.g. 500"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Unit</label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-bold"
              >
                <option value="KG">KG (Kilograms)</option>
                <option value="QUINTAL">QUINTAL (100 KG)</option>
                <option value="TON">TON (1000 KG)</option>
                <option value="CRATE">CRATE</option>
                <option value="PIECES">PIECES</option>
                <option value="BAG">BAG</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expected Price (₹)</label>
              <input
                type="number"
                required
                min="1"
                name="expectedPrice"
                value={formData.expectedPrice}
                onChange={handleChange}
                placeholder="e.g. 28"
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1">Min Reserve Bid (₹)</label>
              <input
                type="number"
                required
                min="1"
                name="minBidPrice"
                value={formData.minBidPrice}
                onChange={handleChange}
                placeholder="e.g. 20"
                className="w-full p-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-xs font-black text-emerald-950"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-emerald-900 cursor-pointer">
              <input
                type="checkbox"
                name="organicCertified"
                checked={formData.organicCertified}
                onChange={handleChange}
                className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
              />
              <span>100% Certified Organic Harvest</span>
            </label>
          </div>
        </div>

        {/* Farm Location */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            3. Farm Pickup Location
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Village</label>
              <input
                type="text"
                name="village"
                value={formData.village}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Taluka</label>
              <input
                type="text"
                name="taluka"
                value={formData.taluka}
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

        {/* Photos */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            4. Crop Photos & Verification Images
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={imageInput}
              onChange={(e) => setImageInput(e.target.value)}
              placeholder="Paste Image URL (or use demo prefill)"
              className="flex-1 p-2.5 rounded-xl border border-slate-300 text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold"
            >
              + Add Image
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto py-1">
            {images.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200">
                <img src={img} alt="Uploaded" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <Sprout className="w-5 h-5" />
          <span>{loading ? 'Submitting Produce Lot...' : 'Publish Produce Lot for Verification'}</span>
        </button>
      </form>
    </div>
  );
};

export default AddProductPage;
