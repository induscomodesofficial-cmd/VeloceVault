import React from 'react';
import { CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

export function VerificationBadge({ status, customLabel }) {
  if (status === 'verified_historical') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        {customLabel || 'Verified Factory / Historical Data'}
      </span>
    );
  }

  if (status === 'estimate') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-400">
        <AlertTriangle className="h-3.5 w-3.5" />
        {customLabel || 'Market Estimate'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-500/30 bg-zinc-500/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-400">
      <HelpCircle className="h-3.5 w-3.5" />
      {customLabel || 'Limited / Unverified Record'}
    </span>
  );
}