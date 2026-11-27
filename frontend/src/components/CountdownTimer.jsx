import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const CountdownTimer = ({ targetDate, onExpire, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    if (!targetDate) return { hours: 0, minutes: 0, seconds: 0, isExpired: true };
    const difference = new Date(targetDate) - new Date();

    if (difference <= 0) {
      return { hours: 0, minutes: 0, seconds: 0, isExpired: true };
    }

    return {
      hours: Math.floor(difference / (1000 * 60 * 60)),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      isExpired: false,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      if (remaining.isExpired && onExpire) {
        onExpire();
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.isExpired) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
        <Clock className="w-3.5 h-3.5" /> Auction Ended
      </span>
    );
  }

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse-subtle">
        <Clock className="w-3 h-3 text-amber-700" />
        {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1.5 font-mono text-sm">
      <div className="bg-slate-900 text-amber-400 px-2.5 py-1.5 rounded-lg font-bold shadow-inner">
        {String(timeLeft.hours).padStart(2, '0')}
        <span className="text-[10px] text-slate-400 block font-sans font-normal text-center">HRS</span>
      </div>
      <span className="font-bold text-slate-400">:</span>
      <div className="bg-slate-900 text-amber-400 px-2.5 py-1.5 rounded-lg font-bold shadow-inner">
        {String(timeLeft.minutes).padStart(2, '0')}
        <span className="text-[10px] text-slate-400 block font-sans font-normal text-center">MIN</span>
      </div>
      <span className="font-bold text-slate-400">:</span>
      <div className="bg-slate-900 text-amber-400 px-2.5 py-1.5 rounded-lg font-bold shadow-inner">
        {String(timeLeft.seconds).padStart(2, '0')}
        <span className="text-[10px] text-slate-400 block font-sans font-normal text-center">SEC</span>
      </div>
    </div>
  );
};

export default CountdownTimer;
