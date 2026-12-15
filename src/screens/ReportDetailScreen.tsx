import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FastForward,
  MapPin,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  ThumbsUp,
  XCircle,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { InteractiveMap } from '../components/InteractiveMap';
import { PrototypeNoticeBanner } from '../components/PrototypeNoticeBanner';
import { SeverityBadge, SimulationBadge, StatusBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { Complaint, ComplaintStatus } from '../types/civic';
import { formatCoords, formatFullDateTime } from '../utils/formatters';

interface TimelineMilestone {
  stepNumber: number;
  label: string;
  detail: string;
  timestamp: string;
  completed: boolean;
}

/**
 * Builds the 7-milestone status timeline using ONLY events that actually exist
 * in the complaint's demo record (never fabricating future milestones).
 */
function buildExistingTimeline(complaint: Complaint): TimelineMilestone[] {
  const milestones: TimelineMilestone[] = [];
  const statusRank: Record<ComplaintStatus, number> = {
    Submitted: 1,
    'Under Review': 3,
    'In Progress': 5,
    Resolved: 6,
    Verified: 7,
  };
  const rank = statusRank[complaint.status];

  const findEvent = (predicate: (title: string) => boolean) =>
    complaint.activityHistory.find((e) => predicate(e.title.toLowerCase()));

  // 1. Report created (always exists)
  milestones.push({
    stepNumber: 1,
    label: 'Report created',
    detail: `Submitted by ${complaint.reporterName}`,
    timestamp: complaint.submittedAt,
    completed: true,
  });

  // 2. AI analysis completed (exists whenever aiAnalysis is present)
  if (complaint.aiAnalysis) {
    const aiEv = findEvent((t) => t.includes('ai') || t.includes('triage') || t.includes('priority'));
    milestones.push({
      stepNumber: 2,
      label: 'AI analysis completed',
      detail: `${complaint.aiAnalysis.detectedCategory} · ${complaint.severity} severity (simulated)`,
      timestamp: aiEv?.timestamp ?? complaint.submittedAt,
      completed: true,
    });
  }

  // 3. Awaiting administrative review
  if (rank >= 1) {
    const revEv = findEvent((t) => t.includes('review'));
    milestones.push({
      stepNumber: 3,
      label: 'Awaiting administrative review',
      detail:
        rank >= 3
          ? 'Reviewed in demonstration queue'
          : 'Queued for demonstration administrative review',
      timestamp: revEv?.timestamp ?? complaint.submittedAt,
      completed: rank >= 3,
    });
  }

  // 4. Assigned to department (exists once Under Review or beyond)
  if (rank >= 3) {
    const assignEv = findEvent((t) => t.includes('review') || t.includes('assign'));
    milestones.push({
      stepNumber: 4,
      label: 'Assigned to department',
      detail: complaint.aiAnalysis.recommendedDepartment,
      timestamp: assignEv?.timestamp ?? complaint.submittedAt,
      completed: true,
    });
  }

  // 5. Work in progress (exists once In Progress or beyond)
  if (rank >= 5) {
    const progEv = findEvent((t) => t.includes('progress'));
    milestones.push({
      stepNumber: 5,
      label: 'Work in progress',
      detail: progEv?.description ?? 'Field remediation logged in demonstration workflow.',
      timestamp: progEv?.timestamp ?? complaint.submittedAt,
      completed: true,
    });
  }

  // 6. Resolution submitted (exists once Resolved or Verified)
  if (rank >= 6) {
    const resEv = findEvent((t) => t.includes('resolved'));
    milestones.push({
      stepNumber: 6,
      label: 'Resolution submitted',
      detail:
        complaint.resolutionEvidence?.note ??
        resEv?.description ??
        'Marked resolved in demonstration workflow.',
      timestamp:
        complaint.resolutionEvidence?.submittedAt ?? resEv?.timestamp ?? complaint.submittedAt,
      completed: true,
    });
  }

  // 7. Citizen verification (exists once citizen verified or reopened)
  if (complaint.citizenVerification) {
    milestones.push({
      stepNumber: 7,
      label: 'Citizen verification',
      detail: complaint.citizenVerification.verified
        ? `Confirmed resolved — "${complaint.citizenVerification.note}"`
        : `Marked not resolved — "${complaint.citizenVerification.note}"`,
      timestamp: complaint.citizenVerification.verifiedAt,
      completed: complaint.citizenVerification.verified,
    });
  }

  return milestones;
}

export const ReportDetailScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    complaints,
    toggleUpvote,
    advanceComplaintStatus,
    verifyComplaintResolution,
  } = useCivic();

  const [feedback, setFeedback] = useState('');
  const [showFeedbackInput, setShowFeedbackInput] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');

  const complaint = complaints.find((c) => c.id === id);

  const header = (
    <div className="bg-white border-b border-[#E7ECE8] px-4 py-3 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => navigate('/reports')}
        aria-label="Back to reports"
        className="w-9 h-9 rounded-xl border border-[#E7ECE8] flex items-center justify-center text-[#17231D] hover:bg-[#F7F9F7] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>

      <h1 className="text-[15px] font-bold text-[#142A3B]">My Report</h1>

      {complaint ? (
        <button
          type="button"
          onClick={() => toggleUpvote(complaint.id)}
          aria-label="Support report"
          className={`h-9 px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
            complaint.upvotedByMe
              ? 'bg-[#E9F3EE] text-[#176B45] border-[#CBE2D6]'
              : 'bg-white text-[#142A3B] border-[#E7ECE8]'
          }`}
        >
          <ThumbsUp className="w-3.5 h-3.5" />
          <span className="tabular-nums">{complaint.supporters}</span>
        </button>
      ) : (
        <div className="w-9" />
      )}
    </div>
  );

  if (!complaint) {
    return (
      <MobileShell header={header} showBottomNav showReportFab={false}>
        <div className="p-6 text-center space-y-3">
          <h2 className="text-base font-bold text-[#142A3B]">Report not found</h2>
          <p className="text-xs text-[#758078]">
            This report ID may have been cleared when demo data was reset.
          </p>
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="h-10 px-4 rounded-xl bg-[#176B45] text-white text-xs font-semibold cursor-pointer"
          >
            Back to My Reports
          </button>
        </div>
      </MobileShell>
    );
  }

  const timeline = buildExistingTimeline(complaint);
  const demoOrder: ComplaintStatus[] = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];
  const currentDemoIdx = demoOrder.indexOf(complaint.status);
  const canAdvanceDemo = currentDemoIdx >= 0 && currentDemoIdx < demoOrder.length - 1;

  const handleCitizenDecision = (resolved: boolean) => {
    verifyComplaintResolution(complaint.id, resolved, feedback);
    setFeedback('');
    setShowFeedbackInput(false);
    setSavedBanner(
      resolved
        ? 'Verification saved — report marked Verified.'
        : 'Feedback saved — report reopened as In Progress.'
    );
    window.setTimeout(() => setSavedBanner(''), 3000);
  };

  return (
    <MobileShell header={header} showBottomNav showReportFab={false}>
      <div className="px-4 py-4 pb-10 space-y-4">
        {/* HEADER SUMMARY CARD: ID, Title, Status Badge, Submission Date */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-2.5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#142A3B] tabular-nums">{complaint.id}</span>
            <div className="flex items-center gap-1.5">
              <SeverityBadge severity={complaint.severity} />
              <StatusBadge status={complaint.status} />
            </div>
          </div>

          <h2 className="text-base font-bold text-[#142A3B] leading-snug">{complaint.title}</h2>

          <div className="flex items-center gap-1.5 text-[11px] text-[#758078] tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-[#176B45]" />
            <span>Submitted {formatFullDateTime(complaint.submittedAt)}</span>
          </div>
        </section>

        {/* ORIGINAL ISSUE PHOTOGRAPH */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs">
          <img
            src={complaint.imageUrl}
            alt={complaint.title}
            className="w-full h-48 object-cover bg-[#142A3B]"
          />
          <div className="p-3.5 text-xs text-[#4A5850] leading-relaxed">
            {complaint.description}
          </div>
        </section>

        {/* RESOLUTION EVIDENCE & CITIZEN VERIFICATION ACTIONS */}
        {(complaint.status === 'Resolved' || complaint.resolutionEvidence) && (
          <section className="bg-white border border-[#CBE2D6] rounded-2xl overflow-hidden shadow-xs space-y-0">
            <div className="px-4 py-3 bg-[#E9F3EE] border-b border-[#CBE2D6] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[#142A3B]">
                <ShieldCheck className="w-4 h-4 text-[#176B45]" />
                <span>Resolution Evidence</span>
              </div>
              <SimulationBadge label="Demo Record" />
            </div>

            {complaint.resolutionEvidence && (
              <div>
                <img
                  src={complaint.resolutionEvidence.imageUrl}
                  alt="Resolution evidence"
                  className="w-full h-40 object-cover bg-[#142A3B]"
                />
                <div className="p-3.5 space-y-1">
                  <p className="text-xs text-[#17231D] leading-relaxed">
                    {complaint.resolutionEvidence.note}
                  </p>
                  <div className="text-[10.5px] text-[#758078] tabular-nums">
                    {complaint.resolutionEvidence.actor} ·{' '}
                    {formatFullDateTime(complaint.resolutionEvidence.submittedAt)}
                  </div>
                </div>
              </div>
            )}

            {/* CITIZEN ACTIONS: Confirm Resolved · Not Resolved · Provide Feedback */}
            {complaint.status === 'Resolved' && (
              <div className="p-3.5 pt-2 border-t border-[#E7ECE8] bg-[#FAFBF9] space-y-3">
                <div className="text-xs font-bold text-[#142A3B]">
                  Is this issue resolved on the ground?
                </div>

                {showFeedbackInput && (
                  <textarea
                    rows={2}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Share your on-site observation or feedback..."
                    className="w-full rounded-xl bg-white border border-[#D4DDD7] focus:border-[#176B45] p-2.5 text-xs text-[#17231D] outline-none resize-none"
                  />
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCitizenDecision(true)}
                    className="h-10 rounded-xl bg-[#176B45] hover:bg-[#115335] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm Resolved</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCitizenDecision(false)}
                    className="h-10 rounded-xl bg-white border border-[#C94C4C]/40 hover:bg-[#FAECEC] text-[#A83838] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Not Resolved</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFeedbackInput((v) => !v)}
                  className="w-full h-9 rounded-lg bg-white border border-[#E7ECE8] hover:bg-[#F1F5F2] text-[11.5px] font-semibold text-[#142A3B] flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#176B45]" />
                  <span>{showFeedbackInput ? 'Hide Feedback Box' : 'Provide Feedback'}</span>
                </button>
              </div>
            )}

            {/* Persisted Citizen Verification Summary */}
            {complaint.citizenVerification && complaint.status === 'Verified' && (
              <div className="px-4 py-3 bg-[#E9F3EE] border-t border-[#CBE2D6] flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#142A3B]">Citizen Verification Saved</div>
                  <p className="text-[#3E5649] mt-0.5">{complaint.citizenVerification.note}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {savedBanner && (
          <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] px-3.5 py-2.5 text-xs font-semibold text-[#176B45] animate-fade-up">
            {savedBanner}
          </div>
        )}

        {/* STATUS TIMELINE (Only displays milestones that exist in the demo record) */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
              Status Timeline
            </h3>
            <span className="text-[11px] font-semibold text-[#176B45] tabular-nums">
              {timeline.length} of 7 stages logged
            </span>
          </div>

          <div className="space-y-3.5 pl-1">
            {timeline.map((stage, idx) => {
              const isLatest = idx === timeline.length - 1;
              return (
                <div key={stage.stepNumber} className="relative pl-7">
                  {idx < timeline.length - 1 && (
                    <span className="absolute left-[9px] top-5 bottom-[-18px] w-[2px] bg-[#176B45]/30" />
                  )}
                  <span
                    className={`absolute left-0 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isLatest && !stage.completed
                        ? 'bg-[#FBF4E7] border-2 border-[#D99A32] text-[#9E6B16]'
                        : 'bg-[#176B45] text-white'
                    }`}
                  >
                    {stage.completed ? '✓' : stage.stepNumber}
                  </span>

                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-[#142A3B]">{stage.label}</div>
                    <p className="text-[11.5px] text-[#4A5850] leading-snug">{stage.detail}</p>
                    <div className="text-[10px] text-[#8C9890] tabular-nums">
                      {formatFullDateTime(stage.timestamp)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {canAdvanceDemo && (
            <button
              type="button"
              onClick={() => advanceComplaintStatus(complaint.id)}
              className="w-full h-10 rounded-xl bg-[#EBF0F4] hover:bg-[#DFE8EF] border border-[#D2DDE6] text-[#142A3B] text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5 text-[#176B45]" />
              <span>Simulate Next Milestone ({demoOrder[currentDemoIdx + 1]})</span>
            </button>
          )}
        </section>

        {/* LOCATION: Small Map & Address */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#758078]">
            <MapPin className="w-3.5 h-3.5 text-[#176B45]" />
            <span>Location</span>
          </div>

          <InteractiveMap
            mode="static"
            center={[complaint.location.latitude, complaint.location.longitude]}
            selectedPoint={[complaint.location.latitude, complaint.location.longitude]}
            zoom={15}
            heightClass="h-36"
          />

          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-[#17231D]">{complaint.location.address}</div>
            <div className="text-[11px] text-[#758078]">
              {complaint.location.ward} · {complaint.location.city}
            </div>
            <div className="text-[10.5px] text-[#758078] tabular-nums">
              {formatCoords(complaint.location.latitude, complaint.location.longitude)}
            </div>
          </div>
        </section>

        {/* ACTIVITY — Chronological Updates */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#758078]">
              <Clock className="w-3.5 h-3.5 text-[#176B45]" />
              <span>Activity Log</span>
            </div>
            <span className="text-[10.5px] text-[#758078] tabular-nums">
              {complaint.activityHistory.length} updates
            </span>
          </div>

          <div className="divide-y divide-[#F0F3F1]">
            {complaint.activityHistory.map((event) => (
              <div key={event.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#142A3B]">{event.title}</span>
                  <span className="text-[10px] text-[#8C9890] tabular-nums shrink-0">
                    {formatFullDateTime(event.timestamp)}
                  </span>
                </div>
                <p className="text-[11px] text-[#758078] leading-snug">{event.description}</p>
                <div className="text-[10px] font-medium text-[#176B45]">{event.actor}</div>
              </div>
            ))}
          </div>
        </section>

        <PrototypeNoticeBanner compact />
      </div>
    </MobileShell>
  );
};
