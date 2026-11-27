import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, X, Maximize2, Sparkles, Sprout } from 'lucide-react';
import KrishiSevakChat from './KrishiSevakChat';
import { useLanguage } from '../context/LanguageContext';

/**
 * Global Floating KrishiSevak Agricultural Assistant Widget
 * Renders on all public and dashboard views for instant help
 */
const KrushiSahayakAI = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { language } = useLanguage();
  const isMr = language === 'mr';

  return (
    <>
      {/* Floating Trigger Button */}
      <aside aria-label="Floating Assistant" className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
        {!isOpen && (
          <div className="hidden sm:flex items-center gap-2 bg-[#0F3A22] text-white text-xs font-bold px-3.5 py-2 rounded-2xl shadow-xl border border-emerald-500/30 animate-fade-in pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{isMr ? 'कृषीसेवक — मदत हवी आहे?' : 'KrishiSevak — Need Help?'}</span>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0F3A22] via-[#14532d] to-[#16a34a] hover:from-[#14532d] hover:to-[#22c55e] text-white flex items-center justify-center shadow-xl shadow-emerald-950/40 hover:scale-105 active:scale-95 transition-all border border-emerald-400/40 group relative"
          aria-label={isOpen ? 'Close KrishiSevak assistant' : 'Open KrishiSevak assistant'}
        >
          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <>
              <Bot className="w-7 h-7 text-emerald-100 group-hover:rotate-6 transition-transform" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 border-2 border-[#0F3A22] rounded-full" />
            </>
          )}
        </button>
      </aside>

      {/* Floating Assistant Slide-Up Modal */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[95vw] sm:w-[440px] h-[580px] max-h-[80vh] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col bg-white animate-fade-in">
          {/* Top Control Bar with Expand Link */}
          <div className="bg-[#0F3A22] px-4 py-2 border-b border-emerald-900 flex items-center justify-between text-xs text-stone-200">
            <span className="font-semibold text-[11px] text-emerald-300">
              {isMr ? 'कृषीसेवक सहाय्यक' : 'KrishiSevak Companion'}
            </span>
            <div className="flex items-center gap-2">
              <Link
                to="/assistant"
                onClick={() => setIsOpen(false)}
                className="hover:text-white flex items-center gap-1 text-[11px] font-bold bg-white/10 px-2 py-0.5 rounded-md hover:bg-white/20 transition-colors"
                title="Open full page"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Full Page</span>
              </Link>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:text-white p-1 rounded-md transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Component */}
          <div className="flex-1 overflow-hidden">
            <KrishiSevakChat isFullPage={false} />
          </div>
        </div>
      )}
    </>
  );
};

export default KrushiSahayakAI;
