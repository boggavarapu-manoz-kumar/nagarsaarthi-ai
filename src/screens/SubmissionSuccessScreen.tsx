import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Home,
  Info,
  MapPin,
  Share2,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { StatusBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { formatFullDateTime } from '../utils/formatters';

export const SubmissionSuccessScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { complaints } = useCivic();

  const [copiedId, setCopiedId] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');

  const complaint = complaints.find((c) => c.id === id);

  const handleCopyId = async () => {
    if (!complaint) return;
    try {
      await navigator.clipboard.writeText(complaint.id);
    } catch {
      // Fallback for non-secure contexts
      const el = document.createElement('textarea');
      el.value = complaint.id;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 2000);
  };

  const handleShareSummary = async () => {
    if (!complaint) return;
    const summaryText = [
      `NagarSaarthi AI — Civic Report Summary (Prototype)`,
      `ID: ${complaint.id}`,
      `Issue: ${complaint.title}`,
      `Category: ${complaint.category} (${complaint.severity})`,
      `Locality: ${complaint.location.ward}, ${complaint.location.city}`,
      `Status: ${complaint.status}`,
      `Logged: ${formatFullDateTime(complaint.submittedAt)}`,
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `NagarSaarthi AI Report ${complaint.id}`,
          text: summaryText,
        });
        setShareFeedback('Report summary shared.');
        window.setTimeout(() => setShareFeedback(''), 2500);
        return;
      } catch {
        // User cancelled or share unavailable — fall through to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(summaryText);
      setShareFeedback('Report summary copied to clipboard.');
    } catch {
      setShareFeedback('Summary ready to copy from complaint details.');
    }
    window.setTimeout(() => setShareFeedback(''), 2500);
  };

  const localityDisplay = complaint
    ? `${
        complaint.location.ward.includes('—')
          ? complaint.location.ward.split('—')[1].trim()
          : complaint.location.landmark
      }, ${complaint.location.city}`
    : '';

  return (
    <MobileShell showBottomNav={false} showReportFab={false} bgClass="bg-white">
      <div className="min-h-full px-5 py-8 flex flex-col justify-between gap-6 bg-white">
        <div className="space-y-6">
          {/* CENTERED SUCCESS ANIMATION & HEADING */}
          <div className="text-center pt-4 space-y-3.5">
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#E9F3EE] animate-pulse-ring" />
              <svg
                viewBox="0 0 80 80"
                className="w-20 h-20 relative z-10 animate-check-pop"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="40" cy="40" r="38" fill="#E9F3EE" stroke="#CBE2D6" strokeWidth="2" />
                <circle cx="40" cy="40" r="28" fill="#176B45" />
                <path
                  d="M28.5 40.5L36.5 48.5L52 32.5"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-check-draw"
                />
              </svg>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-[22px] font-bold text-[#142A3B] tracking-[-0.02em] leading-snug">
                Report Successfully Created
              </h1>
              <p className="text-xs text-[#758078] leading-relaxed">
                Your demonstration report has been saved.
              </p>
            </div>
          </div>

          {/* COMPLAINT DETAILS CARD */}
          {complaint ? (
            <section className="bg-[#F7F9F7] border border-[#E7ECE8] rounded-2xl p-4 space-y-3.5 animate-fade-up">
              {/* Unique Complaint ID + Copy Button */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E7ECE8]">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#758078]">
                    Complaint ID
                  </div>
                  <div className="text-base font-bold text-[#142A3B] tabular-nums mt-0.5">
                    {complaint.id}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyId}
                  className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    copiedId
                      ? 'bg-[#E9F3EE] border-[#CBE2D6] text-[#176B45]'
                      : 'bg-white border-[#E7ECE8] text-[#142A3B] hover:bg-[#F1F5F2]'
                  }`}
                >
                  {copiedId ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#758078]" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </div>

              {/* Structured Details */}
              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="text-[10.5px] font-medium text-[#758078]">Issue Title</div>
                  <div className="font-semibold text-[#142A3B] mt-0.5 leading-snug">
                    {complaint.title}
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10.5px] font-medium text-[#758078]">
                      Selected Locality
                    </div>
                    <div className="font-semibold text-[#17231D] mt-0.5">{localityDisplay}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#758078] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10.5px] font-medium text-[#758078]">
                      Submission Timestamp
                    </div>
                    <div className="font-medium text-[#17231D] tabular-nums mt-0.5">
                      {formatFullDateTime(complaint.submittedAt)}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E7ECE8] flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#758078]">Current Status</span>
                  <StatusBadge status={complaint.status} />
                </div>
              </div>
            </section>
          ) : (
            <div className="rounded-2xl bg-[#F7F9F7] border border-[#E7ECE8] p-4 text-center text-xs text-[#758078]">
              Report record saved locally. Open My Reports to view it.
            </div>
          )}

          {shareFeedback && (
            <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] px-3 py-2 text-center text-xs font-semibold text-[#176B45] animate-fade-up">
              {shareFeedback}
            </div>
          )}

          {/* PROTOTYPE NOTE */}
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-[#F2F6F9] border border-[#DDE6EE] text-[11px] text-[#4B5B66] leading-relaxed">
            <Info className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
            <span>
              This is a prototype record and has not been transmitted to a municipal authority.
            </span>
          </div>
        </div>

        {/* THREE PRIMARY / SECONDARY ACTIONS */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => navigate(complaint ? `/reports/${complaint.id}` : '/reports')}
            className="w-full h-12 rounded-xl bg-[#176B45] hover:bg-[#115335] active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_16px_rgba(23,107,69,0.22)]"
          >
            <span>Track My Report</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="h-11 rounded-xl bg-white border border-[#E7ECE8] hover:bg-[#F7F9F7] text-xs font-semibold text-[#142A3B] flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={handleShareSummary}
              className="h-11 rounded-xl bg-white border border-[#E7ECE8] hover:bg-[#F7F9F7] text-xs font-semibold text-[#142A3B] flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#176B45]" />
              <span>Share Summary</span>
            </button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};
