import React, { useState, useEffect } from 'react';
import {
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Search,
  Filter,
  RefreshCw,
  Phone,
  Navigation,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const DeliveryManagementPage = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedDelivery, setSelectedDelivery] = useState(null);

  const fetchDeliveries = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getDeliveries();
      if (res.success) {
        setDeliveries(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const filtered = deliveries.filter((d) => {
    const matchesSearch =
      !search ||
      d.trackingNumber?.toLowerCase().includes(search.toLowerCase()) ||
      d.orderId?.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
      d.driverName?.toLowerCase().includes(search.toLowerCase()) ||
      d.vehicleNumber?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-teal-600" />
            Shipment Logistics, Live Tracking & Delivery Verification
          </h1>
          <p className="text-xs text-slate-500">
            Real-time fulfillment tracking, carrier telemetry, and secure OTP verification status for escrow fund release.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchDeliveries}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Shipments
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Total Consignments</span>
          <div className="text-2xl font-black text-slate-900">{deliveries.length}</div>
          <span className="text-[10px] text-slate-400">All registered logistics jobs</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">In Active Transit</span>
          <div className="text-2xl font-black text-indigo-700">
            {deliveries.filter((d) => d.status === 'IN_TRANSIT' || d.status === 'OUT_FOR_DELIVERY').length}
          </div>
          <span className="text-[10px] text-indigo-600 font-bold">On-road haulage active</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Delivered & Verified</span>
          <div className="text-2xl font-black text-emerald-700">
            {deliveries.filter((d) => d.status === 'DELIVERED').length}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">OTP-authorized settlements</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Pending Pickup</span>
          <div className="text-2xl font-black text-amber-600">
            {deliveries.filter((d) => d.status === 'PENDING' || d.status === 'SCHEDULED').length}
          </div>
          <span className="text-[10px] text-amber-600 font-bold">Awaiting farm dispatch</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search tracking #, order #, driver, vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto overflow-x-auto">
          {['ALL', 'PENDING', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg transition-all whitespace-nowrap ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Deliveries List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500">Loading delivery telemetry...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold">
            No deliveries found matching current criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((del) => {
              const isDelivered = del.status === 'DELIVERED';
              const isInTransit = del.status === 'IN_TRANSIT' || del.status === 'OUT_FOR_DELIVERY';

              return (
                <div key={del._id} className="p-5 hover:bg-slate-50/80 transition-colors space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                        #{del.trackingNumber || `TRK-${del._id.substring(0, 8)}`}
                      </span>
                      <span className="font-semibold text-slate-600">
                        Order #{del.orderId?.orderNumber || 'ORD-000'}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                          isDelivered
                            ? 'bg-emerald-100 text-emerald-800'
                            : isInTransit
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {del.status?.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-[11px]">
                        Dispatched: {new Date(del.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-700">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Pickup Origin</span>
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="font-semibold">{del.pickupAddress || 'Farmer Farm Location, Maharashtra'}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Drop Destination</span>
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span className="font-semibold">{del.dropAddress || 'Buyer Warehouse / Mandi'}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Assigned Carrier & Driver</span>
                      <div className="flex items-center justify-between">
                        <div>
                          <strong className="text-slate-900 block">{del.driverName || 'Driver Assigned'}</strong>
                          <span className="text-[10px] text-slate-400 font-mono">{del.vehicleNumber || 'MH-15-AB-1234'}</span>
                        </div>
                        {del.driverContact && (
                          <a
                            href={`tel:${del.driverContact}`}
                            className="flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-1 rounded-lg"
                          >
                            <Phone className="w-3 h-3" />
                            Call
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* OTP and Security Status (Section 20) */}
                  <div className="pt-2 flex items-center justify-between border-t border-slate-100 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-indigo-600" />
                      <span className="text-[11px] font-medium text-slate-600">
                        Escrow Release Mechanism: <strong className="text-slate-900">Buyer Delivery OTP Required</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-md flex items-center gap-1 ${
                          isDelivered
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        {isDelivered ? 'OTP Verified & Funds Released' : 'OTP Verification Pending at Drop'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryManagementPage;
