import React from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ReportFlowHeaderProps {
  title: string;
  subtitle?: string;
  step: number; // 1: Capture, 2: Analyze, 3: Location (incl. Duplicates), 4: Review
  totalSteps?: number;
  backTo?: string;
}

const FLOW_STAGES = ['Capture', 'Analyze', 'Location', 'Review'];

export const ReportFlowHeader: React.FC<ReportFlowHeaderProps> = ({
  title,
  subtitle,
  step,
  backTo,
}) => {
  const navigate = useNavigate();
  // Map step 1..5 cleanly onto the 4 named stages (Capture, Analyze, Location, Review)
  const stageIndex = step <= 1 ? 0 : step === 2 ? 1 : step === 3 || step === 4 ? 2 : 3;

  return (
    <div className="bg-white border-b border-[#E7ECE8] px-4 pt-3 pb-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
          aria-label="Go back"
          className="w-9 h-9 rounded-xl border border-[#E7ECE8] flex items-center justify-center text-[#17231D] hover:bg-[#F7F9F7] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="text-center flex-1 min-w-0">
          <h1 className="text-[15px] font-bold text-[#142A3B] leading-tight truncate">{title}</h1>
          {subtitle && (
            <p className="text-[11px] text-[#758078] truncate mt-0.5">{subtitle}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/home')}
          aria-label="Exit reporting flow"
          className="w-9 h-9 rounded-xl border border-[#E7ECE8] flex items-center justify-center text-[#758078] hover:text-[#17231D] hover:bg-[#F7F9F7] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 4-Stage Progress Indicator: Capture -> Analyze -> Location -> Review */}
      <div className="mt-3 flex items-center justify-between gap-1">
        {FLOW_STAGES.map((label, idx) => {
          const completed = idx < stageIndex;
          const active = idx === stageIndex;
          return (
            <React.Fragment key={label}>
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`w-4 h-4 rounded-full text-[9.5px] font-bold flex items-center justify-center shrink-0 tabular-nums transition ${
                    completed
                      ? 'bg-[#176B45] text-white'
                      : active
                      ? 'bg-[#142A3B] text-white'
                      : 'bg-[#E7ECE8] text-[#758078]'
                  }`}
                >
                  {completed ? <Check className="w-2.5 h-2.5" strokeWidth={3} /> : idx + 1}
                </span>
                <span
                  className={`text-[10.5px] truncate ${
                    active
                      ? 'font-bold text-[#142A3B]'
                      : completed
                      ? 'font-semibold text-[#176B45]'
                      : 'font-medium text-[#8C9890]'
                  }`}
                >
                  {label}
                </span>
              </div>
              {idx < FLOW_STAGES.length - 1 && (
                <div
                  className={`flex-1 h-[1.5px] rounded-full ${
                    idx < stageIndex ? 'bg-[#176B45]' : 'bg-[#E7ECE8]'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
