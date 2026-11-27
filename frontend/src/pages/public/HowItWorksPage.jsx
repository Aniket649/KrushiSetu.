import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  CheckCircle2,
  Gavel,
  ShieldCheck,
  CreditCard,
  Truck,
  Star,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

const HowItWorksPage = () => {
  const steps = [
    {
      num: '01',
      title: 'Farmer Lists Produce Lot',
      role: 'Farmer',
      desc: 'Farmer uploads crop photos, enters harvest date, expected price, and sets a minimum reserve price for the auction lot.',
      icon: <Sprout className="w-6 h-6 text-emerald-600" />,
    },
    {
      num: '02',
      title: 'Admin Verification & Audit',
      role: 'Admin',
      desc: 'Platform admins verify the crop grade, quality details, and farm location to maintain market trust.',
      icon: <CheckCircle2 className="w-6 h-6 text-teal-600" />,
    },
    {
      num: '03',
      title: 'Real-Time Socket.IO Bidding',
      role: 'Trader',
      desc: 'Verified traders submit competitive bids. Bids are broadcast in real time with instant outbid alerts.',
      icon: <Gavel className="w-6 h-6 text-amber-600" />,
    },
    {
      num: '04',
      title: 'AI Smart Buyer Selection',
      role: 'Farmer',
      desc: 'When auction closes, the farmer compares buyers using multi-factor recommendation scoring (price, rating, trust, and distance) without being forced to choose blindly.',
      icon: <TrendingUp className="w-6 h-6 text-indigo-600" />,
    },
    {
      num: '05',
      title: 'Digital Escrow Payment',
      role: 'Trader',
      desc: 'Winning buyer completes payment via sandbox UPI / Card gateway. Funds are locked securely in KrushiSetu escrow.',
      icon: <CreditCard className="w-6 h-6 text-emerald-600" />,
    },
    {
      num: '06',
      title: 'Tracked Delivery & Handover OTP',
      role: 'Logistics',
      desc: 'Produce is dispatched. Upon physical handover at destination, 4-digit OTP is verified and funds released to the farmer.',
      icon: <Truck className="w-6 h-6 text-blue-600" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
          Platform Architecture & Governance
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
          How KrushiSetu Operates
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          A step-by-step walkthrough of our transparent, algorithmically protected digital agricultural marketplace.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {steps.map((st) => (
          <div
            key={st.num}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-card-hover transition-all space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl font-black text-slate-300 font-mono">{st.num}</span>
              <div className="p-3 bg-slate-50 rounded-2xl">{st.icon}</div>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Actor: {st.role}
              </span>
              <h3 className="font-bold text-base text-slate-900 mt-1.5">{st.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{st.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-3xl p-8 text-center space-y-4 max-w-3xl mx-auto shadow-xl">
        <h3 className="text-2xl font-black">Ready to Experience Direct Agri-Trading?</h3>
        <p className="text-xs text-emerald-100 max-w-xl mx-auto">
          Try our live demo now. Switch between Farmer, Trader, and Admin personas in 1 click.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/marketplace"
            className="px-6 py-3 rounded-xl bg-white text-emerald-900 font-bold text-xs shadow hover:bg-emerald-50 transition-all"
          >
            Browse Marketplace
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all"
          >
            Sign In with Fast Demo Accounts
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksPage;
