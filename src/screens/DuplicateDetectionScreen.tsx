import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  ThumbsUp,
  Users,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { ReportFlowHeader } from '../components/ReportFlowHeader';
import { CategoryIcon, SimulationBadge, StatusBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { runDuplicateDetection } from '../services/aiSimulator';
import { DuplicateDetectionResult, DuplicateMatch } from '../types/civic';
import { formatRelativeDate } from '../utils/formatters';

type DemoStateMode = 'auto' | 'no_match' | 'possible_duplicate' | 'community_support';

export const DuplicateDetectionScreen: React.FC = () => {
  const navigate = useNavigate();
  const { complaints, draft, updateDraft, supportExistingComplaint } = useCivic();

  const [checking, setChecking] = useState(true);
  const [result, setResult] = useState<DuplicateDetectionResult | null>(
    draft.duplicateDetection ?? null
  );
  const [demoState, setDemoState] = useState<DemoStateMode>('auto');

  const activeCategory =
    draft.editedCategory ??
    draft.aiAnalysis?.detectedCategory ??
    draft.selectedCategoryHint ??
    'Road Potholes';

  useEffect(() => {
    if (!draft.imageUrl || !draft.aiAnalysis || !draft.location) {
      navigate('/report/capture', { replace: true });
      return;
    }

    const timer = window.setTimeout(() => {
      const computed = runDuplicateDetection({
        category: activeCategory,
        location: draft.location!,
        existingComplaints: complaints,
      });
      setResult(computed);
      updateDraft({ duplicateDetection: computed });
      setChecking(false);
    }, 650);

    return () => window.clearTimeout(timer);
  }, []);

  // Derive which of the 3 realistic interface states is shown
  const autoMatches = result?.matches ?? [];
  const autoState: Exclude<DemoStateMode, 'auto'> =
    autoMatches.length === 0
      ? 'no_match'
      : autoMatches[0].status === 'In Progress' || autoMatches[0].status === 'Under Review'
      ? 'community_support'
      : 'possible_duplicate';

  const effectiveState: Exclude<DemoStateMode, 'auto'> =
    demoState === 'auto' ? autoState : demoState;

  // Build fallback preview match only when reviewer explicitly previews a state with 0 auto matches
  const fallbackDemoMatch: DuplicateMatch | null =
    complaints.length > 0
      ? {
          complaintId: complaints[0].id,
          title: complaints[0].title,
          category: complaints[0].category,
          distanceMeters: 64,
          similarityScore: 84,
          status:
            effectiveState === 'community_support' ? 'In Progress' : complaints[0].status,
          supporters: complaints[0].supporters,
          locationAddress: complaints[0].location.address,
          imageUrl: complaints[0].imageUrl,
          submittedAt: complaints[0].submittedAt,
        }
      : null;

  const displayedMatches: DuplicateMatch[] =
    effectiveState === 'no_match'
      ? []
      : autoMatches.length > 0
      ? autoMatches
      : fallbackDemoMatch
      ? [fallbackDemoMatch]
      : [];

  const handleSupportExisting = (complaintId: string) => {
    supportExistingComplaint(complaintId);
    navigate(`/reports/${complaintId}`);
  };

  const handleContinueNew = () => {
    const baseResult: DuplicateDetectionResult = result ?? {
      checkedAt: new Date().toISOString(),
      hasPotentialDuplicates: displayedMatches.length > 0,
      matches: displayedMatches,
      decision: displayedMatches.length > 0 ? 'submitted_as_new' : 'unique',
    };
    updateDraft({
      duplicateDetection: {
        ...baseResult,
        decision: displayedMatches.length > 0 ? 'submitted_as_new' : 'unique',
      },
    });
    navigate('/report/review');
  };

  return (
    <MobileShell
      showBottomNav={false}
      showReportFab={false}
      header={
        <ReportFlowHeader
          title="Checking Nearby Reports"
          subtitle="We are checking whether a similar issue has already been reported."
          step={4}
          backTo="/report/location"
        />
      }
    >
      <div className="min-h-full flex flex-col justify-between">
        <div className="px-4 py-4 pb-28 space-y-4">
          {/* Selected Issue & Location Context Card */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                Your Draft Context
              </span>
              <SimulationBadge label="Demonstration Logic" />
            </div>

            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#142A3B] font-semibold">
                <span className="w-7 h-7 rounded-lg bg-[#E9F3EE] text-[#176B45] flex items-center justify-center shrink-0">
                  <CategoryIcon category={activeCategory} className="w-4 h-4" />
                </span>
                <span>{activeCategory}</span>
              </div>

              <div className="flex items-start gap-2 text-[#4A5850]">
                <MapPin className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-semibold text-[#17231D] truncate">
                    {draft.location?.address ?? 'Selected location'}
                  </div>
                  <div className="text-[11px] text-[#758078] truncate">
                    {draft.location?.ward}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#758078] leading-relaxed pt-2 border-t border-[#F0F3F1]">
              Similarity check compares your selected category and coordinates against open local
              demo reports within 450m. You can always continue with a new report.
            </p>
          </section>

          {/* Subtle Prototype State Switcher so evaluators can inspect all 3 states */}
          {!checking && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: 'auto', label: 'Detected State' },
                  { id: 'no_match', label: '1. No Match' },
                  { id: 'possible_duplicate', label: '2. Possible Duplicate' },
                  { id: 'community_support', label: '3. Community Support' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDemoState(opt.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border transition cursor-pointer ${
                    demoState === opt.id
                      ? 'bg-[#142A3B] text-white border-[#142A3B]'
                      : 'bg-white text-[#758078] border-[#E7ECE8] hover:text-[#142A3B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* LOADING STATE */}
          {checking ? (
            <div className="bg-white border border-[#E7ECE8] rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-7 h-7 text-[#176B45] animate-spin" />
              <div>
                <p className="text-sm font-bold text-[#142A3B]">Checking nearby reports...</p>
                <p className="text-xs text-[#758078] mt-1">
                  Scanning distance and category similarity within 450m (demonstration logic).
                </p>
              </div>
            </div>
          ) : effectiveState === 'no_match' ? (
            /* STATE 1: NO MATCHING REPORTS */
            <div className="bg-white border border-[#CBE2D6] rounded-2xl p-6 text-center space-y-3 animate-fade-up">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E9F3EE] text-[#176B45] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#142A3B]">No Matching Reports Found</h2>
                <p className="text-xs text-[#758078] leading-relaxed">
                  Our demonstration check did not find an active similar issue near this location.
                  Proceed to review and submit your new report.
                </p>
              </div>
            </div>
          ) : (
            /* STATE 2 (POSSIBLE DUPLICATE) & STATE 3 (COMMUNITY SUPPORT) */
            <div className="space-y-3.5 animate-fade-up">
              {effectiveState === 'possible_duplicate' ? (
                <div className="rounded-xl bg-[#FBF4E7] border border-[#F1DCB3] p-3.5 flex items-start gap-2.5 text-xs text-[#8A5D12]">
                  <AlertTriangle className="w-4 h-4 text-[#D99A32] shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong className="font-bold block mb-0.5">
                      Possible Duplicate Found (Demonstration Logic)
                    </strong>
                    A similar issue was recently reported nearby. You can support the existing
                    report to strengthen visibility, or continue with a new report if yours is
                    separate.
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] p-3.5 flex items-start gap-2.5 text-xs text-[#176B45]">
                  <Users className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong className="font-bold text-[#142A3B] block mb-0.5">
                      Existing Issue Available for Community Support
                    </strong>
                    Neighbours have already reported an active issue here. Supporting it records
                    your endorsement and adds it to My Reports so you receive updates.
                  </div>
                </div>
              )}

              {/* POSSIBLE MATCH CARDS */}
              <div className="space-y-3">
                {displayedMatches.map((match) => (
                  <div
                    key={match.complaintId}
                    className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs"
                  >
                    <div className="p-3.5 space-y-3">
                      <div className="flex gap-3">
                        <img
                          src={match.imageUrl}
                          alt={match.title}
                          className="w-20 h-20 rounded-xl object-cover border border-[#E7ECE8] shrink-0 bg-[#F7F9F7]"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#142A3B] tabular-nums">
                              {match.complaintId}
                            </span>
                            <StatusBadge status={match.status} />
                          </div>

                          <h3 className="text-xs font-bold text-[#17231D] line-clamp-2 leading-snug">
                            {match.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-[#758078]">
                            <span className="inline-flex items-center gap-1 font-medium text-[#142A3B]">
                              <CategoryIcon
                                category={match.category}
                                className="w-3 h-3 text-[#176B45]"
                              />
                              {match.category}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <MapPin className="w-3 h-3" />
                              {match.distanceMeters}m away
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Calendar className="w-3 h-3" />
                              {formatRelativeDate(match.submittedAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Simulated Similarity Score Bar */}
                      <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] px-3 py-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#4A5850]">
                          Simulated similarity (demo logic)
                        </span>
                        <span className="text-xs font-bold text-[#176B45] tabular-nums">
                          {match.similarityScore}% match
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSupportExisting(match.complaintId)}
                        className="w-full h-10 rounded-xl bg-[#176B45] hover:bg-[#115335] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>
                          Support Existing Report ({match.supporters}{' '}
                          {match.supporters === 1 ? 'supporter' : 'supporters'})
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA — Never blocks filing a new report */}
        <div className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xs border-t border-[#E7ECE8] px-4 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] z-20">
          <button
            type="button"
            disabled={checking}
            onClick={handleContinueNew}
            className={`w-full h-12 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 ${
              effectiveState === 'no_match'
                ? 'bg-[#176B45] hover:bg-[#115335] text-white shadow-[0_6px_16px_rgba(23,107,69,0.22)]'
                : 'bg-white border border-[#142A3B] text-[#142A3B] hover:bg-[#F1F5F2]'
            }`}
          >
            <span>Continue with New Report</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
