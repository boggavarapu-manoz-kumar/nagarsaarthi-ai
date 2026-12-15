import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  Gauge,
  HelpCircle,
  Loader2,
  RefreshCw,
  ScanEye,
  ShieldAlert,
  Tags,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { ReportFlowHeader } from '../components/ReportFlowHeader';
import { CategoryIcon, SeverityBadge, SimulationBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { buildSimulatedAnalysis } from '../services/aiSimulator';
import { ISSUE_CATEGORIES, IssueCategory, SeverityLevel } from '../types/civic';

const SEVERITY_OPTIONS: SeverityLevel[] = ['Low', 'Medium', 'High', 'Critical'];

function getDetectionHeadline(category: IssueCategory): string {
  switch (category) {
    case 'Road Potholes':
      return 'Road Pothole Detected';
    case 'Damaged Roads':
      return 'Damaged Road Surface Detected';
    case 'Overflowing Garbage':
      return 'Garbage Overflow Detected';
    case 'Blocked Drainage':
      return 'Blocked Drain Detected';
    case 'Broken Streetlights':
      return 'Broken Streetlight Detected';
    case 'Water Leakage':
      return 'Water Leakage Detected';
    case 'Damaged Public Infrastructure':
      return 'Public Infrastructure Damage Detected';
  }
}

function getSeverityExplanation(severity: SeverityLevel, category: IssueCategory): string {
  switch (severity) {
    case 'Critical':
      return `Flagged Critical (simulated) because ${category.toLowerCase()} poses immediate safety or active resource-loss risk and warrants urgent inspection.`;
    case 'High':
      return `Flagged High (simulated) due to elevated commuter or pedestrian hazard and likely deterioration if left unaddressed.`;
    case 'Medium':
      return `Flagged Medium (simulated) as a localized neighbourhood disruption affecting daily convenience and visibility.`;
    case 'Low':
      return `Flagged Low (simulated) as a minor civic maintenance issue suitable for routine ward scheduling.`;
  }
}

function getSuggestedNextAction(category: IssueCategory): string {
  switch (category) {
    case 'Road Potholes':
    case 'Damaged Roads':
      return 'Confirm exact road pin to check for duplicate reports and prepare simulated road-maintenance routing.';
    case 'Water Leakage':
      return 'Verify exact pipeline location to check nearby water alerts and prioritize simulated leak triage.';
    case 'Blocked Drainage':
      return 'Pin the affected drain location so Geo-Intelligence can note local waterlogging sensitivity.';
    default:
      return 'Select exact street location next to run spatial duplicate screening and finalize your report.';
  }
}

export const AIAnalysisScreen: React.FC = () => {
  const navigate = useNavigate();
  const { draft, updateDraft } = useCivic();

  const [completedCount, setCompletedCount] = useState<number>(draft.aiAnalysis ? 3 : 0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(!draft.aiAnalysis);
  const [showHowIdentified, setShowHowIdentified] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!draft.imageUrl) {
      navigate('/report/capture', { replace: true });
      return;
    }

    if (draft.aiAnalysis) {
      setCompletedCount(3);
      setIsAnalyzing(false);
      return;
    }

    const simulated = buildSimulatedAnalysis({
      description: draft.description,
      categoryHint: draft.selectedCategoryHint,
      voiceTranscriptUsed: draft.voiceTranscriptUsed,
    });

    const t1 = window.setTimeout(() => setCompletedCount(1), 420);
    const t2 = window.setTimeout(() => setCompletedCount(2), 860);
    const t3 = window.setTimeout(() => {
      setCompletedCount(3);
      updateDraft({
        aiAnalysis: simulated,
        editedCategory: simulated.detectedCategory,
        editedSeverity: simulated.severity,
      });
      setIsAnalyzing(false);
    }, 1300);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [draft.imageUrl, draft.aiAnalysis]);

  const analysis = draft.aiAnalysis;
  const activeCategory = draft.editedCategory ?? analysis?.detectedCategory ?? 'Road Potholes';
  const activeSeverity = draft.editedSeverity ?? analysis?.severity ?? 'Medium';

  const handleReanalyze = () => {
    setIsEditing(false);
    setCompletedCount(0);
    setIsAnalyzing(true);
    updateDraft({ aiAnalysis: undefined });
  };

  const agents = [
    {
      id: 'perception',
      name: 'Perception Agent',
      subtitle: 'Image examination',
      explanation: 'Examines the uploaded photograph for surface defects, obstruction scale, and visible safety cues.',
      result: analysis
        ? `Visual cues aligned with ${activeCategory} (${analysis.hazardIndicators[0]}) — simulated`
        : 'Scanning photograph...',
      icon: ScanEye,
    },
    {
      id: 'classification',
      name: 'Classification Agent',
      subtitle: 'Issue identification',
      explanation: 'Maps visual cues and citizen notes into NagarSaarthi’s 7 civic infrastructure categories.',
      result: analysis ? `Suggested Category: ${activeCategory} (simulated)` : 'Matching civic taxonomy...',
      icon: Tags,
    },
    {
      id: 'priority',
      name: 'Priority Agent',
      subtitle: 'Urgency estimation',
      explanation: 'Estimates public-safety urgency and assigns a Low–Critical severity tier.',
      result: analysis
        ? `${activeSeverity} Severity · Priority Index ${analysis.priorityScore}/100 (simulated)`
        : 'Calculating urgency tier...',
      icon: Gauge,
    },
  ];

  return (
    <MobileShell
      showBottomNav={false}
      showReportFab={false}
      header={
        <ReportFlowHeader
          title="Understanding Your Issue"
          subtitle="Simulated multi-agent review"
          step={2}
          backTo="/report/capture"
        />
      }
    >
      <div className="min-h-full flex flex-col justify-between">
        <div className="px-4 py-4 pb-28 space-y-4">
          {/* Uploaded Photograph at the Top */}
          <div className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs">
            <div className="relative">
              {draft.imageUrl && (
                <img
                  src={draft.imageUrl}
                  alt="Uploaded civic issue"
                  className="w-full h-48 object-cover bg-[#142A3B]"
                />
              )}
              <div className="absolute top-2.5 left-2.5">
                <SimulationBadge label="Simulated Analysis" />
              </div>
            </div>
          </div>

          {/* ANALYSIS RESULT CARD */}
          {!isAnalyzing && analysis && (
            <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3.5 shadow-xs animate-fade-up">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#176B45]">
                    Simulated Detection Result
                  </div>
                  <h2 className="text-lg font-bold text-[#142A3B] tracking-tight leading-snug">
                    {getDetectionHeadline(activeCategory)}
                  </h2>
                </div>
                <SeverityBadge severity={activeSeverity} />
              </div>

              {/* Suggested Category + Simulated Confidence Indicator */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#758078]">
                    Suggested Category
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#142A3B] mt-1">
                    <CategoryIcon category={activeCategory} className="w-3.5 h-3.5 text-[#176B45] shrink-0" />
                    <span className="truncate">{activeCategory}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#758078]">
                    Simulated Fit Score
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-[#176B45] tabular-nums">
                      {analysis.confidence}% (Demo)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#E1E9E3] mt-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#176B45]"
                      style={{ width: `${analysis.confidence}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Short Description */}
              <p className="text-xs text-[#4A5850] leading-relaxed">{analysis.summary}</p>

              {/* Severity Explanation */}
              <div className="rounded-xl bg-[#FAFBF9] border border-[#E7ECE8] p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#142A3B]">
                    Why {activeSeverity} Severity?
                  </span>
                  <span className="text-[10px] text-[#758078]">Low · Medium · High · Critical</span>
                </div>
                <p className="text-[11.5px] text-[#4A5850] leading-relaxed">
                  {getSeverityExplanation(activeSeverity, activeCategory)}
                </p>
              </div>

              {/* Suggested Next Action */}
              <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] px-3 py-2.5 flex items-start gap-2 text-xs text-[#142A3B]">
                <ShieldAlert className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-[11px] text-[#176B45]">
                    Suggested Next Action
                  </span>
                  <span className="text-[11.5px] text-[#2D4538] leading-snug">
                    {getSuggestedNextAction(activeCategory)}
                  </span>
                </div>
              </div>

              {/* Inline Edit Details Drawer */}
              {isEditing && (
                <div className="pt-3 border-t border-[#E7ECE8] space-y-3 animate-fade-up">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#142A3B]">
                      Adjust Category
                    </label>
                    <select
                      value={activeCategory}
                      onChange={(e) =>
                        updateDraft({ editedCategory: e.target.value as IssueCategory })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] text-xs font-medium text-[#17231D] outline-none focus:border-[#176B45]"
                    >
                      {ISSUE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#142A3B]">
                      Adjust Severity Level
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SEVERITY_OPTIONS.map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => updateDraft({ editedSeverity: level })}
                          className={`h-9 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            activeSeverity === level
                              ? 'bg-[#142A3B] text-white border-[#142A3B]'
                              : 'bg-white text-[#17231D] border-[#E7ECE8] hover:bg-[#F7F9F7]'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* AGENT ACTIVITY — Clean Vertical 3-Agent Execution Sequence */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
                Agent Activity
              </h3>
              <span className="text-[11px] font-semibold text-[#176B45] tabular-nums">
                {completedCount} of 3 complete
              </span>
            </div>

            <div className="space-y-3">
              {agents.map((agent, idx) => {
                const Icon = agent.icon;
                const done = idx < completedCount;
                const processing = idx === completedCount && isAnalyzing;

                return (
                  <div key={agent.id} className="relative flex gap-3">
                    {/* Vertical connector line */}
                    {idx < agents.length - 1 && (
                      <span
                        className={`absolute left-[17px] top-10 bottom-[-14px] w-[1.5px] ${
                          done ? 'bg-[#176B45]' : 'bg-[#E7ECE8]'
                        }`}
                      />
                    )}

                    {/* Agent Icon Node */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition ${
                        done
                          ? 'bg-[#E9F3EE] border-[#CBE2D6] text-[#176B45]'
                          : processing
                          ? 'bg-[#142A3B] border-[#142A3B] text-white'
                          : 'bg-[#F7F9F7] border-[#E7ECE8] text-[#8C9890]'
                      }`}
                    >
                      {processing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                    </div>

                    {/* Agent Content */}
                    <div className="flex-1 min-w-0 rounded-xl border border-[#E7ECE8] bg-[#FAFBF9] p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-[#142A3B]">
                          {idx + 1}. {agent.name}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                            done
                              ? 'text-[#176B45]'
                              : processing
                              ? 'text-[#142A3B]'
                              : 'text-[#8C9890]'
                          }`}
                        >
                          {done && <CheckCircle2 className="w-3 h-3" />}
                          {done ? 'Complete' : processing ? 'Processing...' : 'Queued'}
                        </span>
                      </div>
                      <div className="text-[10.5px] font-medium text-[#758078]">
                        {agent.subtitle}
                      </div>
                      <p className="text-[11px] text-[#4A5850] leading-snug">
                        {agent.explanation}
                      </p>
                      <div className="pt-1 text-[11px] font-semibold text-[#142A3B]">
                        {done ? agent.result : processing ? 'Running simulated check...' : 'Waiting for previous agent'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Expandable "How was this identified?" Section */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowHowIdentified((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer hover:bg-[#FAFBF9] transition"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#142A3B]">
                <HelpCircle className="w-4 h-4 text-[#176B45]" />
                How was this identified?
              </span>
              {showHowIdentified ? (
                <ChevronUp className="w-4 h-4 text-[#758078]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#758078]" />
              )}
            </button>

            {showHowIdentified && (
              <div className="px-4 pb-4 pt-1 border-t border-[#F0F3F1] text-[11.5px] text-[#4A5850] space-y-2 leading-relaxed">
                <p>
                  In this demonstration prototype, the Perception, Classification, and Priority
                  agents run a <strong className="text-[#142A3B]">simulated local triage</strong>{' '}
                  using your selected photo, category hint, and written or spoken description.
                </p>
                <p>
                  The displayed fit score is a simulated demonstration indicator and is{' '}
                  <strong className="text-[#142A3B]">not</strong> an independently verified
                  machine-learning probability. You can edit the category or severity at any time
                  before continuing.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Bottom Actions: Re-analyze · Edit Details · Continue */}
        <div className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xs border-t border-[#E7ECE8] px-4 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] space-y-2 z-20">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleReanalyze}
              className="h-10 rounded-xl bg-white border border-[#E7ECE8] hover:bg-[#F7F9F7] disabled:opacity-50 text-xs font-semibold text-[#142A3B] flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-analyze</span>
            </button>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => setIsEditing((v) => !v)}
              className={`h-10 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 ${
                isEditing
                  ? 'bg-[#142A3B] text-white border-[#142A3B]'
                  : 'bg-white border-[#E7ECE8] text-[#142A3B] hover:bg-[#F7F9F7]'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Done Editing' : 'Edit Details'}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => navigate('/report/location')}
            className="w-full h-12 rounded-xl bg-[#176B45] hover:bg-[#115335] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_16px_rgba(23,107,69,0.22)]"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
