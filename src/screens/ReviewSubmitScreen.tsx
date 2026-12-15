import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Building2,
  Check,
  CopyCheck,
  Edit3,
  Info,
  Loader2,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { ReportFlowHeader } from '../components/ReportFlowHeader';
import { CategoryIcon, SeverityBadge, SimulationBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { ISSUE_CATEGORIES, IssueCategory } from '../types/civic';
import { formatCoords, getDepartmentForCategory } from '../utils/formatters';

export const ReviewSubmitScreen: React.FC = () => {
  const navigate = useNavigate();
  const { draft, updateDraft, submitDraftReport } = useCivic();

  const [confirmed, setConfirmed] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);
  const submittedRef = useRef(false);

  // Inline editing toggles for Section 2 (Category & Title) and Section 3 (Description)
  const [editingTitleCat, setEditingTitleCat] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);

  useEffect(() => {
    if (submittedRef.current) return;
    if (!draft.imageUrl || !draft.aiAnalysis || !draft.location) {
      navigate('/report/capture', { replace: true });
    }
  }, [draft.imageUrl, draft.aiAnalysis, draft.location, navigate]);

  if (!draft.imageUrl || !draft.aiAnalysis || !draft.location) {
    return null;
  }

  const category: IssueCategory = draft.editedCategory ?? draft.aiAnalysis.detectedCategory;
  const severity = draft.editedSeverity ?? draft.aiAnalysis.severity;
  const department = getDepartmentForCategory(category);
  const computedTitle =
    draft.customTitle?.trim() || `${category} — ${draft.location.landmark}`;
  const totalPhotos = 1 + (draft.additionalImages?.length ?? 0);

  const handleSubmit = () => {
    if (!confirmed) {
      setValidationError(
        'Please confirm that you have reviewed the report information before submitting.'
      );
      return;
    }
    setValidationError('');
    setSubmitting(true);

    window.setTimeout(() => {
      submittedRef.current = true;
      const created = submitDraftReport();
      setSubmitting(false);
      if (created) {
        navigate(`/report/success/${created.id}`, { replace: true });
      } else {
        submittedRef.current = false;
      }
    }, 450);
  };

  const handleSaveDraft = () => {
    updateDraft({
      customTitle: computedTitle,
      editedCategory: category,
      editedSeverity: severity,
    });
    setDraftSavedNotice(true);
    window.setTimeout(() => {
      navigate('/home');
    }, 850);
  };

  return (
    <MobileShell
      showBottomNav={false}
      showReportFab={false}
      header={
        <ReportFlowHeader
          title="Review Your Report"
          subtitle="Check every section before submitting"
          step={5}
          backTo="/report/duplicates"
        />
      }
    >
      <div className="min-h-full flex flex-col justify-between">
        <div className="px-4 py-4 pb-36 space-y-3.5">
          {/* SECTION 1 — ISSUE PHOTOGRAPH */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs">
            <div className="px-4 py-2.5 flex items-center justify-between border-b border-[#F0F3F1]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                1. Issue Photograph
              </span>
              <button
                type="button"
                onClick={() => navigate('/report/capture')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                Edit
              </button>
            </div>
            <div className="relative">
              <img
                src={draft.imageUrl}
                alt="Issue evidence"
                className="w-full h-44 object-cover bg-[#142A3B]"
              />
              {totalPhotos > 1 && (
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#142A3B]/85 text-white text-[10.5px] font-semibold">
                  +{totalPhotos - 1} more photo{totalPhotos - 1 > 1 ? 's' : ''}
                </span>
              )}
            </div>
          </section>

          {/* SECTION 2 — ISSUE CATEGORY AND TITLE */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                2. Issue Category &amp; Title
              </span>
              <button
                type="button"
                onClick={() => setEditingTitleCat((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                {editingTitleCat ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Done
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </>
                )}
              </button>
            </div>

            {editingTitleCat ? (
              <div className="space-y-2.5 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">Report Title</label>
                  <input
                    type="text"
                    value={draft.customTitle ?? computedTitle}
                    onChange={(e) => updateDraft({ customTitle: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">Category</label>
                  <select
                    value={category}
                    onChange={(e) =>
                      updateDraft({ editedCategory: e.target.value as IssueCategory })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] text-xs font-medium text-[#17231D] outline-none"
                  >
                    {ISSUE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E9F3EE] text-[#176B45] text-xs font-semibold">
                  <CategoryIcon category={category} className="w-3.5 h-3.5" />
                  <span>{category}</span>
                </div>
                <h2 className="text-sm font-bold text-[#142A3B] leading-snug">{computedTitle}</h2>
              </div>
            )}
          </section>

          {/* SECTION 3 — CITIZEN DESCRIPTION */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                3. Citizen Description
              </span>
              <button
                type="button"
                onClick={() => setEditingDesc((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                {editingDesc ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Done
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </>
                )}
              </button>
            </div>

            {editingDesc ? (
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => updateDraft({ description: e.target.value })}
                className="w-full rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] p-2.5 text-xs text-[#17231D] outline-none resize-none leading-relaxed"
              />
            ) : (
              <p className="text-xs text-[#4A5850] leading-relaxed">
                {draft.description.trim() || 'No additional description provided.'}
              </p>
            )}
          </section>

          {/* SECTION 4 — SELECTED LOCATION */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                4. Selected Location
              </span>
              <button
                type="button"
                onClick={() => navigate('/report/location')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                Edit
              </button>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-[#17231D]">{draft.location.address}</div>
                <div className="text-[11px] text-[#758078]">
                  {draft.location.ward} · {draft.location.city}
                </div>
                <div className="text-[11px] text-[#758078] tabular-nums">
                  {formatCoords(draft.location.latitude, draft.location.longitude)}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5 — AI ANALYSIS AND SEVERITY */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                5. AI Analysis &amp; Severity
              </span>
              <button
                type="button"
                onClick={() => navigate('/report/analysis')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                Edit
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SeverityBadge severity={severity} />
                <span className="text-xs font-semibold text-[#142A3B] tabular-nums">
                  Priority {draft.aiAnalysis.priorityScore}/100
                </span>
              </div>
              <SimulationBadge label="Simulated AI" />
            </div>

            <p className="text-[11.5px] text-[#4A5850] leading-relaxed">
              {draft.aiAnalysis.summary}
            </p>

            <div className="flex items-start gap-2 pt-1 text-[11px] text-[#758078]">
              <Building2 className="w-3.5 h-3.5 text-[#142A3B] shrink-0 mt-0.5" />
              <span>{department}</span>
            </div>
          </section>

          {/* SECTION 6 — DUPLICATE DETECTION RESULT */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                6. Duplicate Detection Result
              </span>
              <button
                type="button"
                onClick={() => navigate('/report/duplicates')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                Edit
              </button>
            </div>

            <div className="flex items-start gap-2.5 text-xs">
              <CopyCheck className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#142A3B]">
                  {draft.duplicateDetection?.decision === 'submitted_as_new'
                    ? 'Nearby matches reviewed — filing as a distinct new report'
                    : 'No matching nearby reports found (demonstration check)'}
                </div>
                <div className="text-[11px] text-[#758078] mt-0.5">
                  Checked within 450m radius using demonstration logic.
                </div>
              </div>
            </div>
          </section>

          {/* CONFIRMATION CHECKBOX */}
          <label
            className={`flex items-start gap-3 rounded-2xl border p-3.5 cursor-pointer transition ${
              validationError
                ? 'bg-[#FAECEC]/40 border-[#C94C4C]'
                : confirmed
                ? 'bg-[#E9F3EE] border-[#CBE2D6]'
                : 'bg-white border-[#E7ECE8]'
            }`}
          >
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => {
                setConfirmed(e.target.checked);
                if (e.target.checked) setValidationError('');
              }}
              className="mt-0.5 w-4 h-4 accent-[#176B45] shrink-0 cursor-pointer"
            />
            <span className="text-xs font-medium text-[#142A3B] leading-snug">
              I have reviewed the information and confirm that it is accurate.
            </span>
          </label>

          {validationError && (
            <p className="text-xs font-medium text-[#C94C4C] px-1">{validationError}</p>
          )}

          {/* PROTOTYPE DISCLOSURE */}
          <div className="rounded-xl border border-[#D8E2EA] bg-[#F2F6F9] px-3.5 py-3 flex items-start gap-2.5 text-xs text-[#142A3B]">
            <Info className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[#4B5B66]">
              This demonstration stores your report in the NagarSaarthi AI prototype. It does not
              automatically submit a complaint to a government authority.
            </p>
          </div>

          {draftSavedNotice && (
            <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#176B45] animate-fade-up">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Draft saved locally. Returning to Home...</span>
            </div>
          )}
        </div>

        {/* Sticky Primary & Secondary CTAs */}
        <div className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xs border-t border-[#E7ECE8] px-4 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] space-y-2 z-20">
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="w-full h-12 rounded-xl bg-[#176B45] hover:bg-[#115335] disabled:opacity-60 active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_16px_rgba(23,107,69,0.22)]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Report...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Report</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSaveDraft}
            className="w-full h-10 rounded-xl bg-white border border-[#E7ECE8] hover:bg-[#F7F9F7] text-xs font-semibold text-[#142A3B] flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#758078]" />
            <span>Save as Draft</span>
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
