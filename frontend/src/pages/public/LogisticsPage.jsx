import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Snowflake,
  Truck,
  MapPin,
  Thermometer,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Calendar,
  Layers,
  Sparkles,
  ArrowRight,
  Clock,
  Sun,
  Zap,
} from 'lucide-react';

const LogisticsPage = () => {
  const { t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState('storage'); // 'storage' | 'transport'
  const [storages, setStorages] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedStorage, setSelectedStorage] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [bookingCrop, setBookingCrop] = useState('Tomato');
  const [bookingQuantity, setBookingQuantity] = useState(50);
  const [bookingDays, setBookingDays] = useState(30);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const fetchLogisticsData = async () => {
    setLoading(true);
    try {
      const [storageRes, vehicleRes] = await Promise.all([
        api.get('/logistics/cold-storages'),
        api.get('/logistics/vehicles'),
      ]);
      setStorages(storageRes.data || []);
      setVehicles(vehicleRes.data || []);
    } catch (error) {
      console.error('Failed to fetch logistics data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogisticsData();
  }, []);

  const handleOpenStorageModal = (storage) => {
    setSelectedStorage(storage);
    setSelectedVehicle(null);
    setBookingSuccess(false);
    setBookingModalOpen(true);
  };

  const handleOpenVehicleModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setSelectedStorage(null);
    setBookingSuccess(false);
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please log in with a Demo Account to complete this booking.');
      return;
    }

    try {
      if (selectedStorage) {
        await api.post('/logistics/book-storage', {
          coldStorageId: selectedStorage._id,
          cropName: bookingCrop,
          quantityQuintals: parseFloat(bookingQuantity),
          durationDays: parseInt(bookingDays),
        });
      } else if (selectedVehicle) {
        await api.post('/logistics/book-vehicle', {
          vehicleType: selectedVehicle.vehicleType,
          cropName: bookingCrop,
          quantityQuintals: parseFloat(bookingQuantity),
          distanceKm: 45,
        });
      }
      setBookingSuccess(true);
      fetchLogisticsData();
    } catch (error) {
      console.error('Booking failed:', error);
      alert(error.message || 'Booking failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30 mb-3 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cold Chain & Direct Farm Logistics Grid</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Cold Storage & Agri-Logistics Infrastructure
            </h1>
            <p className="mt-2 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Preserve crop freshness, prevent distress selling, and book temperature-controlled warehouse space or refrigerated transport vehicles directly from farm-gate to destination.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-md">
              <Snowflake className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider block">Controlled Atmosphere</span>
              <span className="text-xl font-extrabold text-white">0°C to 15°C Range</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-3xl p-3 shadow-sm border border-slate-200/80 flex items-center justify-center sm:justify-start gap-2 max-w-md">
          <button
            onClick={() => setActiveTab('storage')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs font-extrabold transition-all ${
              activeTab === 'storage'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Snowflake className="w-4 h-4" />
            <span>Cold Storage Warehouses ({storages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('transport')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs font-extrabold transition-all ${
              activeTab === 'transport'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Refrigerated Transport Fleet ({vehicles.length})</span>
          </button>
        </div>

        {/* Tab 1: Cold Storage Warehouses */}
        {activeTab === 'storage' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {storages.map((storage) => (
              <div
                key={storage._id}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Image & Badges */}
                  <div className="relative h-48 rounded-2xl overflow-hidden">
                    <img src={storage.image} alt={storage.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1">
                        <Thermometer className="w-3 h-3 text-emerald-400" />
                        <span>{storage.temperatureRange.minTempCelsius}°C to {storage.temperatureRange.maxTempCelsius}°C</span>
                      </span>
                      {storage.solarPowered && (
                        <span className="bg-amber-500/90 backdrop-blur-md text-slate-950 text-[10px] font-black uppercase px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Sun className="w-3 h-3" />
                          <span>Solar Powered</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black text-slate-900">{storage.name}</h3>
                      <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg">
                        ★ {storage.rating}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-semibold flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{storage.location.address}, {storage.location.district}</span>
                    </p>
                  </div>

                  {/* Capacity & Price Metrics */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Available Capacity</span>
                      <p className="text-base font-black text-slate-800">
                        {storage.availableCapacityMT} <span className="text-xs font-semibold text-slate-500">/ {storage.totalCapacityMT} MT</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Daily Rental</span>
                      <p className="text-base font-black text-emerald-600">
                        ₹{storage.dailyRatePerQuintal} <span className="text-xs font-semibold text-slate-500">/ Quintal / Day</span>
                      </p>
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="flex flex-wrap gap-1.5">
                    {storage.features.map((f, i) => (
                      <span key={i} className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        ✓ {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => handleOpenStorageModal(storage)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Reserve Storage Slot</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Refrigerated Transport Fleet */}
        {activeTab === 'transport' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {vehicles.map((veh) => (
              <div
                key={veh.id}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="relative h-44 rounded-2xl overflow-hidden">
                    <img src={veh.image} alt={veh.vehicleType} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border border-white/10">
                      {veh.temperatureControl}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-slate-900">{veh.vehicleType}</h3>
                    <p className="text-xs text-slate-400 font-medium">Driver: {veh.driverName} • ★ {veh.rating}</p>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80 space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Payload Capacity:</span>
                      <span className="text-slate-900 font-black">{veh.capacityMT} Metric Tonnes</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>Rate / Kilometer:</span>
                      <span className="text-emerald-700 font-black">₹{veh.ratePerKmINR} / KM</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenVehicleModal(veh)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
                >
                  <Truck className="w-4 h-4" />
                  <span>Book Dispatch Vehicle</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 animate-scaleUp">
            {bookingSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900">Booking Confirmed!</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Your reservation request has been processed. A dispatch OTP and booking confirmation has been sent to your registered mobile.
                </p>
                <button
                  onClick={() => setBookingModalOpen(false)}
                  className="mt-4 bg-emerald-600 text-white font-bold py-2.5 px-6 rounded-xl text-xs"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-extrabold text-slate-900 text-base">
                    {selectedStorage ? `Book Space: ${selectedStorage.name}` : `Book Transport: ${selectedVehicle?.vehicleType}`}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setBookingModalOpen(false)}
                    className="text-slate-400 hover:text-slate-700 text-sm font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Crop Name</label>
                    <input
                      type="text"
                      value={bookingCrop}
                      onChange={(e) => setBookingCrop(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Quantity in Quintals</label>
                    <input
                      type="number"
                      value={bookingQuantity}
                      onChange={(e) => setBookingQuantity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                      required
                      min="1"
                    />
                  </div>

                  {selectedStorage && (
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Storage Duration (Days)</label>
                      <input
                        type="number"
                        value={bookingDays}
                        onChange={(e) => setBookingDays(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                        required
                        min="1"
                      />
                    </div>
                  )}

                  {/* Estimated Cost Box */}
                  <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 flex justify-between items-center">
                    <span className="font-bold text-emerald-900">Total Estimated Cost:</span>
                    <span className="text-base font-black text-emerald-700">
                      ₹
                      {selectedStorage
                        ? (bookingQuantity * selectedStorage.dailyRatePerQuintal * bookingDays).toLocaleString('en-IN')
                        : (45 * (selectedVehicle?.ratePerKmINR || 30) + 500).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-md shadow-emerald-600/20"
                >
                  Confirm & Generate Dispatch Slip
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LogisticsPage;
