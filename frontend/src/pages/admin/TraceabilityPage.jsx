import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Sprout,
  CheckCircle2,
  Truck,
  Snowflake,
  MapPin,
  Calendar,
  ShieldCheck,
  Search,
  Printer,
  Sparkles,
  ArrowRight,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const TraceabilityPage = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBatch, setSelectedBatch] = useState(null);

  const fetchTraceability = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getTraceability();
      if (res.success && res.data) {
        const batchList = Array.isArray(res.data) ? res.data : (res.data.batches || []);
        setBatches(batchList);
        if (batchList.length > 0) {
          setSelectedBatch(batchList[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching traceability:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTraceability();
  }, []);

  const defaultBatch = {
    batchId: 'KS-TRC-2026-N09',
    crop: 'Nashik Premium Red Onion',
    grade: 'Grade A+ Export Quality',
    quantity: '15,000 kg',
    farmer: {
      name: 'Bhausaheb Patil',
      farmLocation: 'Lasalgaon, Niphad, Nashik, Maharashtra',
      coordinates: '20.1472° N, 74.2255° E',
      soilHealth: 'Optimal NPK (Nitrogen 180, Phosphorus 45, Potassium 210), pH 6.8',
      sowingDate: '15 May 2026',
      harvestDate: '28 Aug 2026',
    },
    qualityInspection: {
      aiScore: '96/100',
      moistureContent: '11.8% (Dry cured)',
      sizeDiameter: '55mm - 65mm (Export grade)',
      defectRate: '< 1.2%',
      pesticideResidue: 'ND (None Detected / Certified Organic)',
    },
    coldChain: {
      facility: 'Sahyadri Agro Cold Storage, Mohadi Hub',
      storageTemp: '16.5°C',
      humidity: '68% RH',
      intakeDate: '29 Aug 2026',
    },
    logistics: {
      vehicleNo: 'MH-15-EG-4412',
      driver: 'Ramesh Patil',
      route: 'Lasalgaon FPO → Vashi APMC Mandi',
      dispatchTime: '01 Sep 2026, 06:00 AM',
      deliveredTime: '01 Sep 2026, 11:45 AM',
    },
    buyer: {
      name: 'Metro Mega Retailers Ltd',
      mandiLotNo: 'APMC-VSH-LOT-8821',
      settlementStatus: 'Escrow Released to Farmer',
    },
  };

  const active = selectedBatch || defaultBatch;

  const handlePrintQR = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <QrCode className="w-6 h-6 text-teal-600" />
            Farm-to-Fork Produce Traceability & QR Provenance Ledger
          </h1>
          <p className="text-xs text-slate-500">
            End-to-end transparent supply chain audit trails from seed sowing to consumer checkout for zero intermediary tampering.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintQR}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Traceability Label
          </button>
          <button
            onClick={fetchTraceability}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Main Grid: Batch Selector & Detailed Traceability Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Batches Search & List */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="font-bold text-sm text-slate-900">Produce Batches</h3>
            <p className="text-[11px] text-slate-500">Select lot to inspect immutable audit trail</p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search batch #, farmer, crop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
            />
          </div>

          <div className="space-y-2">
            {[defaultBatch, {
              ...defaultBatch,
              batchId: 'KS-TRC-2026-T14',
              crop: 'Hybrid Greenhouse Tomato',
              grade: 'Grade A',
              farmer: { ...defaultBatch.farmer, name: 'Santosh Shinde', farmLocation: 'Narayangaon, Junnar' },
            }, {
              ...defaultBatch,
              batchId: 'KS-TRC-2026-S02',
              crop: 'Organic Yellow Soybean',
              grade: 'Grade A Premium',
              farmer: { ...defaultBatch.farmer, name: 'Anand Deshmukh', farmLocation: 'Amravati Cluster' },
            }].map((b) => (
              <button
                key={b.batchId}
                onClick={() => setSelectedBatch(b)}
                className={`w-full text-left p-3 rounded-2xl border transition-all space-y-1 ${
                  active.batchId === b.batchId
                    ? 'bg-teal-50 border-teal-300 ring-2 ring-teal-500/20 shadow-sm'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-teal-800">{b.batchId}</span>
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    {b.grade.split(' ')[0]}
                  </span>
                </div>
                <h4 className="font-bold text-xs text-slate-900">{b.crop}</h4>
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Sprout className="w-3 h-3 text-emerald-600" />
                  {b.farmer.name} • {b.farmer.farmLocation.split(',')[0]}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Interactive Farm-to-Fork Timeline (Section 23) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
          {/* Top Banner with QR Card */}
          <div className="bg-gradient-to-r from-teal-900 via-emerald-900 to-slate-900 rounded-2xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-teal-400/20 text-teal-300 border border-teal-400/30">
                Verified Provenance
              </span>
              <h2 className="text-lg font-black">{active.crop}</h2>
              <div className="text-xs text-teal-200 font-mono">
                Batch ID: <strong>{active.batchId}</strong> • {active.quantity}
              </div>
            </div>

            {/* QR Mock code box */}
            <div className="bg-white p-2.5 rounded-xl flex flex-col items-center gap-1 text-slate-900 shadow-md">
              <QrCode className="w-16 h-16 text-slate-900" />
              <span className="text-[9px] font-mono font-bold text-slate-500">Scan Farm Stamp</span>
            </div>
          </div>

          {/* Chronological Timeline */}
          <div className="space-y-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Complete Stage-by-Stage Verification Log
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {/* Stage 1: Farm Origin */}
              <div className="relative space-y-2">
                <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black shadow">
                  1
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Sprout className="w-4 h-4 text-emerald-600" />
                      Stage 1: Farm Production & Soil Genesis
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">Sown: {active.farmer.sowingDate}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">Farmer Name & Geo-Location</span>
                      <strong>{active.farmer.name}</strong> ({active.farmer.farmLocation})
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">GPS Coordinates</span>
                      <span className="font-mono text-[11px] text-slate-600">{active.farmer.coordinates}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded-lg font-medium">
                    🌱 <strong>Soil Health Card:</strong> {active.farmer.soilHealth}
                  </div>
                </div>
              </div>

              {/* Stage 2: AI Quality Grading */}
              <div className="relative space-y-2">
                <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px] font-black shadow">
                  2
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-teal-600" />
                      Stage 2: Harvest & Computer Vision Quality Grading
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">Harvested: {active.farmer.harvestDate}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <span className="text-[9px] text-slate-400 font-bold block">AI Quality Score</span>
                      <strong className="text-teal-700">{active.qualityInspection.aiScore}</strong>
                    </div>
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <span className="text-[9px] text-slate-400 font-bold block">Moisture %</span>
                      <strong className="text-slate-800">{active.qualityInspection.moistureContent}</strong>
                    </div>
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <span className="text-[9px] text-slate-400 font-bold block">Diameter / Size</span>
                      <strong className="text-slate-800">{active.qualityInspection.sizeDiameter}</strong>
                    </div>
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <span className="text-[9px] text-slate-400 font-bold block">Pesticide Residue</span>
                      <strong className="text-emerald-700">{active.qualityInspection.pesticideResidue}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stage 3: Cold Chain & Logistics */}
              <div className="relative space-y-2">
                <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black shadow">
                  3
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-indigo-600" />
                      Stage 3: Pre-Cooling Chamber & Reefer Transit
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">{active.coldChain.intakeDate}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">Cold Storage Unit</span>
                      <strong>{active.coldChain.facility}</strong> ({active.coldChain.storageTemp}, {active.coldChain.humidity})
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">Logistics Carrier & Driver</span>
                      <strong>{active.logistics.driver}</strong> ({active.logistics.vehicleNo})
                    </div>
                  </div>
                </div>
              </div>

              {/* Stage 4: APMC Delivery & Escrow Clearance */}
              <div className="relative space-y-2">
                <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black shadow">
                  4
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Stage 4: Buyer Acceptance & Escrow Clearance
                    </h4>
                    <span className="text-[10px] text-emerald-800 font-mono font-bold">
                      {active.logistics.deliveredTime}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-800">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">Buyer Entity</span>
                      <strong>{active.buyer.name}</strong> (Lot: {active.buyer.mandiLotNo})
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">Escrow Guarantee Status</span>
                      <strong className="text-emerald-700">{active.buyer.settlementStatus}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TraceabilityPage;
