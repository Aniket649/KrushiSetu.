import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, User, ChevronDown, Check } from 'lucide-react';

const DemoAccountsBar = () => {
  const { user, quickSwitchAccount, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const demoAccounts = [
    {
      id: 'FARMER',
      role: 'FARMER',
      name: 'Ramesh Patil',
      subtitle: 'Farmer (Nashik, Maharashtra) - Has 500kg Tomato Lot',
      icon: '🌾',
      redirect: '/farmer/dashboard',
    },
    {
      id: 'TRADER_A',
      role: 'TRADER',
      name: 'Amit Agrawal',
      subtitle: 'Trader (Agrawal Agro, Pune) - Winning Tomato Bidder',
      icon: '🏬',
      redirect: '/trader/dashboard',
    },
    {
      id: 'TRADER_B',
      role: 'TRADER',
      name: 'Vikram Mehta',
      subtitle: 'Trader (Mehta Exports, Mumbai) - Outbid Competitor',
      icon: '🚢',
      redirect: '/trader/dashboard',
    },
    {
      id: 'CUSTOMER',
      role: 'CUSTOMER',
      name: 'Priya Deshmukh',
      subtitle: 'Direct Consumer (Pune, Maharashtra)',
      icon: '🛒',
      redirect: '/marketplace',
    },
    {
      id: 'ADMIN',
      role: 'ADMIN',
      name: 'Platform Admin',
      subtitle: 'Admin Oversight & Verification Dashboard',
      icon: '🛡️',
      redirect: '/admin/dashboard',
    },
  ];

  const handleSwitch = async (acc) => {
    setSwitching(true);
    setIsOpen(false);
    const res = await quickSwitchAccount(acc.id);
    setSwitching(false);
    if (res.success) {
      navigate(acc.redirect);
    }
  };

  return (
    <div className="bg-slate-900 text-slate-100 text-xs py-1.5 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 font-bold text-amber-400 bg-amber-950/70 border border-amber-500/40 px-2 py-0.5 rounded-md text-[11px]">
            <Sparkles className="w-3 h-3" /> SIH Evaluator Fast-Switch
          </span>
          <span className="text-slate-400 hidden sm:inline text-[11px]">
            Switch roles to test the complete Farmer $\leftrightarrow$ Trader bidding lifecycle:
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-0.5">
          {demoAccounts.map((acc) => {
            const isCurrent = user?.name?.includes(acc.name) || (acc.id === 'ADMIN' && user?.role === 'ADMIN');
            return (
              <button
                key={acc.id}
                onClick={() => handleSwitch(acc)}
                disabled={switching}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isCurrent
                    ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
                title={acc.subtitle}
              >
                <span>{acc.icon}</span>
                <span>{acc.name}</span>
                {isCurrent && <Check className="w-3 h-3 text-white" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DemoAccountsBar;
