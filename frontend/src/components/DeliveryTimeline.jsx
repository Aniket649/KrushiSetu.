import React, { useState } from 'react';
import {
  Truck,
  CheckCircle2,
  Package,
  MapPin,
  Clock,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import api from '../services/api';

const DeliveryTimeline = ({ delivery, order, onRefresh }) => {
  const [otpInput, setOtpInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');

  if (!delivery) return null;

  const milestones = [
    { key: 'PENDING', label: 'Order Confirmed', icon: <Package className="w-4 h-4" /> },
    { key: 'PAID', label: 'Payment Escrow Locked', icon: <ShieldCheck className="w-4 h-4" /> },
    { key: 'PROCESSING', label: 'Produce Graded & Packed', icon: <Package className="w-4 h-4" /> },
    { key: 'IN_TRANSIT', label: 'Direct Agri-Logistics In Transit', icon: <Truck className="w-4 h-4" /> },
    { key: 'DELIVERED', label: 'Delivered & Handed Over', icon: <CheckCircle2 className="w-4 h-4" /> },
  ];

  const currentStatusIndex = milestones.findIndex((m) => m.key === delivery.status) || 0;

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsVerifying(true);
    setOtpError('');
    setOtpSuccess('');

    try {
      const res = await api.post('/deliveries/verify-otp', {
        orderId: delivery.orderId,
        otp: otpInput,
      });

      if (res.success) {
        setOtpSuccess('Produce handover verified successfully! Order completed.');
        if (onRefresh) onRefresh();
      }
    } catch (err) {
      setOtpError(err.message || 'Invalid delivery OTP.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900">Logistics & Delivery Tracking</h4>
            <p className="text-xs text-slate-500 font-mono">
              AWB Tracking #: {delivery.trackingNumber} • {delivery.carrierName}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
          {delivery.status?.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Visual Step Progress Bar */}
      <div className="relative flex justify-between items-center px-4 py-2">
        <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1 bg-slate-100 -z-0">
          <div
            className="h-full bg-emerald-500 transition-all duration-500"
            style={{
              width: `${(Math.max(0, currentStatusIndex) / (milestones.length - 1)) * 100}%`,
            }}
          ></div>
        </div>

        {milestones.map((m, idx) => {
          const isDone = idx <= currentStatusIndex;
          const isCurrent = idx === currentStatusIndex;

          return (
            <div key={m.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                  isDone
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-200 text-slate-500'
                } ${isCurrent ? 'ring-4 ring-emerald-100 scale-110' : ''}`}
              >
                {m.icon}
              </div>
              <span
                className={`text-[10px] text-center mt-2 max-w-[80px] font-medium leading-tight ${
                  isCurrent ? 'text-emerald-700 font-bold' : 'text-slate-500'
                }`}
              >
                {m.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* OTP Handover Verification Card */}
      {!delivery.otpVerified && (
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amber-700" />
              <div>
                <h5 className="font-bold text-xs text-amber-900">
                  Secure Delivery Handover Verification (OTP)
                </h5>
                <p className="text-[11px] text-amber-700">
                  Verify OTP upon physical receipt of produce to release escrow payment. (Demo Handover OTP: <strong className="font-mono">4589</strong>)
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleVerifyOtp} className="flex items-center gap-2">
            <input
              type="text"
              maxLength="4"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Enter 4-digit OTP"
              className="bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest text-slate-800 focus:ring-2 focus:ring-amber-500 outline-none w-36"
            />
            <button
              type="submit"
              disabled={isVerifying || !otpInput}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              {isVerifying ? 'Verifying...' : 'Confirm Delivery Handover'}
            </button>
          </form>

          {otpError && <p className="text-xs text-rose-600 font-medium">⚠️ {otpError}</p>}
          {otpSuccess && <p className="text-xs text-emerald-700 font-bold">✅ {otpSuccess}</p>}
        </div>
      )}

      {/* Real Timeline History */}
      {delivery.timeline && delivery.timeline.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <h5 className="text-xs font-bold text-slate-700">Detailed Dispatch Log:</h5>
          <div className="space-y-1.5 font-mono text-[11px] text-slate-600">
            {delivery.timeline.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-slate-400">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-emerald-700 font-bold">•</span>
                <span className="text-slate-800 font-medium">{item.note || item.status}</span>
                {item.location && <span className="text-slate-400 font-sans">({item.location})</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryTimeline;
