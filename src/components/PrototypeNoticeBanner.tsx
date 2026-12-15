import React from 'react';
import { Info } from 'lucide-react';

interface PrototypeNoticeBannerProps {
  compact?: boolean;
  title?: string;
  message?: string;
}

export const PrototypeNoticeBanner: React.FC<PrototypeNoticeBannerProps> = ({
  compact = false,
  title = 'Demonstration Prototype',
  message = 'Reports are stored locally on this device and AI triage is simulated. No submission is sent to a government authority.',
}) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#EBF0F4] border border-[#D8E2EA] text-[11px] text-[#142A3B] leading-snug">
        <Info className="w-3.5 h-3.5 text-[#176B45] shrink-0" />
        <span>
          <strong className="font-semibold">Prototype:</strong> Local demo storage &amp; simulated AI.
          Not connected to municipal servers.
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#D8E2EA] bg-[#F2F6F9] px-3.5 py-3 flex items-start gap-2.5 text-xs text-[#142A3B]">
      <Info className="w-4 h-4 mt-0.5 text-[#176B45] shrink-0" />
      <div className="leading-relaxed">
        <span className="font-semibold block mb-0.5">{title}</span>
        <span className="text-[#4B5B66]">{message}</span>
      </div>
    </div>
  );
};
