import React, { useState, useEffect } from 'react';
import {
  Truck,
  Snowflake,
  MapPin,
  Compass,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Thermometer,
  ShieldCheck,
  RefreshCw,
  Search,
  ArrowRight,
  TrendingDown,
  Sparkles,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const LogisticsManagementPage = () => {
  const [loading, setLoading] = useState(true);
  const [logisticsData, setLogisticsData] = useState(null);
  const [activeTab, setActiveTab] = useState('BATCHES'); // BATCHES | COLD_STORAGE | FLEET | ROUTE_OPTIMIZER
  const [selectedHub, setSelectedHub] = useState('NASHIK_PUNE');

  const fetchLogistics = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getLogistics();
      if (res.success) {
        setLogisticsData(res.data);
      }
    } catch (err) {
      console.error('Error fetching logistics data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogistics();
  }, []);

  const batches = logisticsData?.batches || [
    {
      id: 'BAT-2026-091',
      crop: 'Fresh Red Onion',
      weightKg: 12500,
      farmerCount: 8,
      origin: 'Lasalgaon Aggregation Point, Nashik',
      destination: 'Vashi APMC Mandi, Navi Mumbai',
      driver: 'Ramesh Patil (MH-15-EG-4412)',
      temperature: '18°C (Ventilated)',
      status: 'IN_TRANSIT',
      progress: 68,
      eta: '3 hrs 20 mins',
    },
    {
      id: 'BAT-2026-092',
      crop: 'Hybrid Tomato',
      weightKg: 8200,
      farmerCount: 5,
      origin: 'Narayangaon Hub, Junnar',
      destination: 'Gultekdi Market Yard, Pune',
      driver: 'Sanjay Deshmukh (MH-12-PQ-8910)',
      temperature: '12°C (Reefer)',
      status: 'IN_TRANSIT',
      progress: 42,
      eta: '1 hr 15 mins',
    },
    {
      id: 'BAT-2026-093',
      crop: 'Alphonso Mango / Pomegranate',
      weightKg: 4500,
      farmerCount: 3,
      origin: 'Ratnagiri Collection Depot',
      destination: 'Air Cargo Complex, Mumbai',
      driver: 'Vijay Kadam (MH-08-AA-3129)',
      temperature: '6°C (Chilled Reefer)',
      status: 'DISPATCHED',
      progress: 15,
      eta: '5 hrs 45 mins',
    },
    {
      id: 'BAT-2026-094',
      crop: 'Green Chillies & Capsicum',
      weightKg: 6300,
      farmerCount: 4,
      origin: 'Baramati FPO Hub',
      destination: 'Kalyan Wholesale Yard',
      driver: 'Pravin Shinde (MH-42-B-9988)',
      temperature: '14°C (Reefer)',
      status: 'DELIVERED',
      progress: 100,
      eta: 'Completed',
    },
  ];

  const coldStorages = logisticsData?.coldStorages || [
    {
      id: 'CS-NSK-01',
      name: 'Sahyadri Agro Mega Cold Chain',
      district: 'Nashik (Mohadi)',
      capacityTonnes: 1500,
      occupiedTonnes: 1180,
      temperatureRange: '0°C to 15°C',
      humidity: '88% RH',
      solarPowered: true,
      status: 'OPTIMAL',
      ratesPerDay: '₹1.80/kg/month',
    },
    {
      id: 'CS-PUN-02',
      name: 'Shivaji Agro Reefer Hub',
      district: 'Pune (Hadapsar)',
      capacityTonnes: 800,
      occupiedTonnes: 650,
      temperatureRange: '2°C to 8°C',
      humidity: '92% RH',
      solarPowered: false,
      status: 'OPTIMAL',
      ratesPerDay: '₹2.10/kg/month',
    },
    {
      id: 'CS-AUR-03',
      name: 'Marathwada Farmers Cold Warehouse',
      district: 'Chhatrapati Sambhajinagar',
      capacityTonnes: 1200,
      occupiedTonnes: 1140,
      temperatureRange: '-2°C to 10°C',
      humidity: '85% RH',
      solarPowered: true,
      status: 'NEAR_CAPACITY',
      ratesPerDay: '₹1.75/kg/month',
    },
    {
      id: 'CS-NAG-04',
      name: 'Orange City Cold Logistics',
      district: 'Nagpur (Kalamna)',
      capacityTonnes: 2000,
      occupiedTonnes: 1420,
      temperatureRange: '4°C to 12°C',
      humidity: '90% RH',
      solarPowered: true,
      status: 'OPTIMAL',
      ratesPerDay: '₹1.90/kg/month',
    },
  ];

  const fleet = logisticsData?.fleet || [
    {
      vehicleNo: 'MH-15-EG-4412',
      type: '10T Heavy Reefer Container',
      driver: 'Ramesh Patil',
      contact: '+91 98220 11982',
      currentLocation: 'Nashik-Mumbai Expressway (Igatpuri)',
      speed: '58 km/h',
      tempReading: '17.8°C',
      status: 'ACTIVE_HAUL',
    },
    {
      vehicleNo: 'MH-12-PQ-8910',
      type: '5T Medium Reefer Van',
      driver: 'Sanjay Deshmukh',
      contact: '+91 98500 44211',
      currentLocation: 'Pune-Nashik Highway (Rajgurunagar)',
      speed: '44 km/h',
      tempReading: '12.1°C',
      status: 'ACTIVE_HAUL',
    },
    {
      vehicleNo: 'MH-08-AA-3129',
      type: '3T Specialized Cold Truck',
      driver: 'Vijay Kadam',
      contact: '+91 94230 77890',
      currentLocation: 'Mumbai-Goa Highway (Chiplun Bypass)',
      speed: '52 km/h',
      tempReading: '5.9°C',
      status: 'ACTIVE_HAUL',
    },
    {
      vehicleNo: 'MH-14-GH-1020',
      type: '8T Open Bed Ventilated',
      driver: 'Mahesh Jadhav',
      contact: '+91 97650 33112',
      currentLocation: 'Lasalgaon Mandi Yard',
      speed: '0 km/h (Loading)',
      tempReading: 'Ambient',
      status: 'IDLE_LOADING',
    },
  ];

  const routePresets = {
    NASHIK_PUNE: {
      title: 'Nashik Aggregation Cluster → Mumbai / Pune Megapolis',
      distance: '184 km',
      optimizedTime: '4 hrs 10 mins',
      traditionalTime: '6 hrs 45 mins',
      fuelSaved: '28.4 Litres (22%)',
      carbonReduction: '74.2 kg CO2e',
      checkpoints: [
        { name: 'Lasalgaon FPO Collection Centre', time: '06:00 AM', status: 'COMPLETED', note: '8 Farmer lots consolidated (12.5T)' },
        { name: 'Pimpalgaon Weighbridge & Quality Scan', time: '07:15 AM', status: 'COMPLETED', note: 'AI Grade A certified' },
        { name: 'Samruddhi Mahamarg Corridor Entry', time: '08:30 AM', status: 'COMPLETED', note: 'Green logistics toll priority pass' },
        { name: 'Igatpuri Temperature Audit Point', time: '09:45 AM', status: 'IN_TRANSIT', note: 'Reefer stabilized at 17.8°C' },
        { name: 'Vashi Terminal Delivery & Docking', time: '10:45 AM (Est)', status: 'PENDING', note: 'Buyer automated escrow receipt ready' },
      ],
    },
    SANGLI_MUMBAI: {
      title: 'Western Maharashtra Fruit Belt → JNPT Port Cold Terminal',
      distance: '340 km',
      optimizedTime: '7 hrs 20 mins',
      traditionalTime: '10 hrs 50 mins',
      fuelSaved: '46.0 Litres (26%)',
      carbonReduction: '121.5 kg CO2e',
      checkpoints: [
        { name: 'Tasgaon Grape Cluster Depot', time: '04:30 AM', status: 'COMPLETED', note: 'Pre-cooling chamber loading' },
        { name: 'Karad Expressway Link', time: '06:15 AM', status: 'COMPLETED', note: 'Telemetry sync online' },
        { name: 'Pune Ring Road Reefer Checkpoint', time: '08:45 AM', status: 'IN_TRANSIT', note: 'Zero transit spoilage recorded' },
        { name: 'JNPT Cold Chain Export Terminal', time: '11:50 AM (Est)', status: 'PENDING', note: 'Phytosanitary clearance queued' },
      ],
    },
  };

  const activeRoute = routePresets[selectedHub] || routePresets.NASHIK_PUNE;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-indigo-600" />
            Cold Storage, Shared Logistics & Multi-Stop Route Optimizer
          </h1>
          <p className="text-xs text-slate-500">
            FPO aggregation batches, real-time refrigerated fleet monitoring, cold warehouse capacity, and carbon-optimized routing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchLogistics}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Telemetry
          </button>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Active FPO Batches</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{batches.length} Batches</div>
          <span className="text-[10px] text-indigo-600 font-bold">
            {batches.reduce((sum, b) => sum + (b.weightKg || 0), 0) / 1000} MT Produce in Transit
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Cold Storage Capacity</span>
            <Snowflake className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-black text-cyan-800">
            {coldStorages.reduce((sum, c) => sum + c.occupiedTonnes, 0)} / {coldStorages.reduce((sum, c) => sum + c.capacityTonnes, 0)} MT
          </div>
          <span className="text-[10px] text-cyan-700 font-bold">78.5% Space Occupied Across Hubs</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Monitored Reefer Fleet</span>
            <Truck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{fleet.length} GPS Units</div>
          <span className="text-[10px] text-emerald-600 font-bold">100% Live Telemetry Online</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">CO₂ Emissions Saved</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600">38.4% Avg Fuel Cut</div>
          <span className="text-[10px] text-emerald-700 font-semibold">Via FPO Batch Pooling</span>
        </div>
      </div>

      {/* View Selector Tabs */}
      <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl text-xs font-bold w-fit overflow-x-auto">
        <button
          onClick={() => setActiveTab('BATCHES')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'BATCHES' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Consolidated Batches ({batches.length})
        </button>
        <button
          onClick={() => setActiveTab('COLD_STORAGE')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'COLD_STORAGE' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Cold Storage Network ({coldStorages.length})
        </button>
        <button
          onClick={() => setActiveTab('FLEET')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'FLEET' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Reefer & Truck Fleet ({fleet.length})
        </button>
        <button
          onClick={() => setActiveTab('ROUTE_OPTIMIZER')}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'ROUTE_OPTIMIZER' ? 'bg-indigo-600 text-white shadow-sm' : 'text-indigo-700 hover:text-indigo-900'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          AI Route Optimizer (Live Simulator)
        </button>
      </div>

      {/* Tab 1: Aggregated Batches */}
      {activeTab === 'BATCHES' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">Active Multi-Farmer Aggregated Batches</h3>
            <span className="text-xs text-slate-500">Batched by geography to eliminate intermediary dead-freight</span>
          </div>

          <div className="space-y-4">
            {batches.map((batch) => (
              <div key={batch.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:border-indigo-300 transition-all space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                      {batch.id}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900">{batch.crop}</h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                      {batch.farmerCount} Farmers Pooled
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full self-start sm:self-auto ${
                      batch.status === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {batch.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-600">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">Total Weight</span>
                    <strong className="text-slate-900">{(batch.weightKg / 1000).toFixed(1)} MT ({batch.weightKg.toLocaleString()} kg)</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">Route Origin → Dest</span>
                    <strong className="text-slate-900 truncate block">{batch.origin.split(',')[0]} → {batch.destination.split(',')[0]}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">Vehicle & Cold Temp</span>
                    <strong className="text-slate-900 block">{batch.temperature}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">Driver Assigned</span>
                    <strong className="text-slate-900 block">{batch.driver}</strong>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                    <span>Transit Progress: {batch.progress}%</span>
                    <span>ETA: {batch.eta}</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-teal-500 rounded-full transition-all"
                      style={{ width: `${batch.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Cold Storages */}
      {activeTab === 'COLD_STORAGE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coldStorages.map((cs) => {
            const occupancyPct = Math.round((cs.occupiedTonnes / cs.capacityTonnes) * 100);
            return (
              <div key={cs.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Snowflake className="w-4 h-4 text-cyan-600" />
                      <h4 className="font-bold text-base text-slate-900">{cs.name}</h4>
                    </div>
                    <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {cs.district}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                      cs.status === 'OPTIMAL' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {cs.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold block">Capacity & Storage</span>
                    <strong className="text-slate-900">{cs.occupiedTonnes} / {cs.capacityTonnes} Tonnes</strong>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${occupancyPct > 85 ? 'bg-amber-500' : 'bg-cyan-600'}`}
                        style={{ width: `${occupancyPct}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold block">Environment Specs</span>
                    <strong className="text-slate-900 block">{cs.temperatureRange}</strong>
                    <span className="text-[10px] text-slate-500">{cs.humidity}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                  <span className="text-slate-500">
                    Rental Benchmark: <strong className="text-slate-900">{cs.ratesPerDay}</strong>
                  </span>
                  {cs.solarPowered && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      ☀️ Solar Microgrid Powered
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Fleet */}
      {activeTab === 'FLEET' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">Refrigerated Logistics Fleet Telemetry</h3>
            <span className="text-xs text-slate-400">Live GPS & Sensor Integration</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Vehicle No & Type</th>
                  <th className="p-3">Driver & Contact</th>
                  <th className="p-3">Live GPS Location</th>
                  <th className="p-3">Speed</th>
                  <th className="p-3">Cargo Temp</th>
                  <th className="p-3 text-right">Operational Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {fleet.map((v, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3">
                      <span className="font-mono font-bold text-slate-900 block">{v.vehicleNo}</span>
                      <span className="text-[11px] text-slate-500">{v.type}</span>
                    </td>
                    <td className="p-3">
                      <span className="font-bold text-slate-900 block">{v.driver}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{v.contact}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5 text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>{v.currentLocation}</span>
                      </div>
                    </td>
                    <td className="p-3 font-mono font-bold">{v.speed}</td>
                    <td className="p-3">
                      <span className="font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-lg border border-cyan-200">
                        {v.tempReading}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                          v.status === 'ACTIVE_HAUL' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {v.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: AI Route Optimizer Visualizer (Section 17) */}
      {activeTab === 'ROUTE_OPTIMIZER' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-600" />
                AI Intelligent Multi-Stop Route Optimizer
              </h3>
              <p className="text-xs text-slate-500">
                Calculates Dijkstra / genetic algorithm optimal paths across farm clusters, cold chambers, and terminal mandis to maximize payload fill-factor and reduce transit decay.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedHub}
                onChange={(e) => setSelectedHub(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-800"
              >
                <option value="NASHIK_PUNE">Nashik Cluster → Mumbai APMC</option>
                <option value="SANGLI_MUMBAI">Sangli Fruit Belt → JNPT Port</option>
              </select>
            </div>
          </div>

          {/* Efficiency Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100 text-xs">
            <div>
              <span className="text-[10px] text-indigo-500 font-bold block uppercase">Optimized Distance</span>
              <strong className="text-base font-black text-indigo-950">{activeRoute.distance}</strong>
            </div>
            <div>
              <span className="text-[10px] text-indigo-500 font-bold block uppercase">Transit Duration</span>
              <strong className="text-base font-black text-indigo-950">{activeRoute.optimizedTime}</strong>
              <span className="text-[10px] text-emerald-700 block font-semibold">vs {activeRoute.traditionalTime} un-optimized</span>
            </div>
            <div>
              <span className="text-[10px] text-indigo-500 font-bold block uppercase">Fuel Savings</span>
              <strong className="text-base font-black text-emerald-700">{activeRoute.fuelSaved}</strong>
            </div>
            <div>
              <span className="text-[10px] text-indigo-500 font-bold block uppercase">CO₂ Abatement</span>
              <strong className="text-base font-black text-emerald-700">{activeRoute.carbonReduction}</strong>
            </div>
          </div>

          {/* Checkpoints Step Visualizer */}
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
              Live Route Checkpoints & Micro-Hub Waypoints
            </h4>

            <div className="space-y-3">
              {activeRoute.checkpoints.map((cp, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                    cp.status === 'COMPLETED'
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : cp.status === 'IN_TRANSIT'
                      ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-500/20 shadow-md'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                        cp.status === 'COMPLETED'
                          ? 'bg-emerald-600 text-white'
                          : cp.status === 'IN_TRANSIT'
                          ? 'bg-indigo-600 text-white animate-pulse'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {idx + 1}
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h5 className="font-bold text-xs text-slate-900">{cp.name}</h5>
                        <span
                          className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                            cp.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : cp.status === 'IN_TRANSIT'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {cp.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium">{cp.note}</p>
                    </div>
                  </div>

                  <span className="font-mono text-xs font-bold text-slate-700 shrink-0">{cp.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogisticsManagementPage;
