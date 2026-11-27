import React from 'react';
import { Sprout, Heart, ShieldCheck, Award, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-800">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg text-white">
                Krushi<span className="text-emerald-400">Setu</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Empowering Indian farmers through intelligent transparent auctions, direct buyer connections, and algorithmic price security.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold pt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>SIH Digital Agri-Escrow Protected</span>
            </div>
          </div>

          {/* Col 2: Agricultural Categories */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Produce Categories</h4>
            <ul className="text-xs space-y-2 text-slate-400">
              <li><Link to="/marketplace?category=Vegetables" className="hover:text-emerald-400">Fresh Vegetables (भाजीपाला)</Link></li>
              <li><Link to="/marketplace?category=Fruits" className="hover:text-emerald-400">Seasonal Fruits (फळे)</Link></li>
              <li><Link to="/marketplace?category=Grains" className="hover:text-emerald-400">Organic Grains & Wheat (धान्य)</Link></li>
              <li><Link to="/marketplace?category=Pulses" className="hover:text-emerald-400">Pulses & Oilseeds (कडधान्ये)</Link></li>
              <li><Link to="/marketplace?category=Spices" className="hover:text-emerald-400">Spices & Cash Crops (मसाले)</Link></li>
            </ul>
          </div>

          {/* Col 3: Quick Platform Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Platform Links</h4>
            <ul className="text-xs space-y-2 text-slate-400">
              <li><Link to="/marketplace" className="hover:text-emerald-400">Live Agricultural Marketplace</Link></li>
              <li><Link to="/how-it-works" className="hover:text-emerald-400">How Real-Time Bidding Works</Link></li>
              <li><Link to="/login" className="hover:text-emerald-400">Trader Portal Login</Link></li>
              <li><Link to="/register" className="hover:text-emerald-400">Farmer Registration</Link></li>
              <li><Link to="/admin/dashboard" className="hover:text-emerald-400">Admin Oversight Center</Link></li>
            </ul>
          </div>

          {/* Col 4: Helplines */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Agri Helpline & Support</h4>
            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <PhoneCall className="w-4 h-4" />
                <span>Kisan Call Center: 1800-180-1551</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Toll-free agricultural support available in Marathi, Hindi, and English.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 KrushiSetu. Built for Smart India Hackathon (SIH).</p>
          <p className="flex items-center gap-1">
            Dedicated to Indian Farmers <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
