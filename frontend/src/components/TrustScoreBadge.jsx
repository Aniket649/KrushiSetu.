import React from 'react';
import { ShieldCheck, ShieldAlert, Award } from 'lucide-react';

const TrustScoreBadge = ({ score = 85, showLabel = true, size = 'md' }) => {
  const numericScore = Number(score) || 85;

  let colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-300';
  let badgeText = 'Verified Top Tier';
  let icon = <Award className="w-3.5 h-3.5 text-emerald-600" />;

  if (numericScore >= 92) {
    colorClass = 'bg-emerald-100 text-emerald-800 border-emerald-400 font-bold';
    badgeText = 'Elite Trust';
    icon = <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />;
  } else if (numericScore >= 80) {
    colorClass = 'bg-teal-50 text-teal-800 border-teal-300';
    badgeText = 'Verified Buyer';
    icon = <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />;
  } else if (numericScore >= 65) {
    colorClass = 'bg-amber-50 text-amber-800 border-amber-300';
    badgeText = 'Standard Trust';
    icon = <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />;
  } else {
    colorClass = 'bg-rose-50 text-rose-800 border-rose-300';
    badgeText = 'Under Observation';
    icon = <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />;
  }

  const sizeClasses = {
    sm: 'text-[11px] px-1.5 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5 font-semibold',
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border shadow-sm ${colorClass} ${sizeClasses[size]}`}
      title={`KrushiSetu Trust Score: ${numericScore}/100. Computed from fulfilled orders, fast payments, verified credentials, and mutual ratings.`}
    >
      {icon}
      <span>{numericScore}/100</span>
      {showLabel && <span className="opacity-80 font-normal">({badgeText})</span>}
    </div>
  );
};

export default TrustScoreBadge;
