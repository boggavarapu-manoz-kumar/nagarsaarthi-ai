import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppNotification,
  CitizenProfile,
  Complaint,
  ComplaintStatus,
  DraftReport,
  IssueCategory,
  SupportedLanguage,
} from '../types/civic';
import { INITIAL_COMPLAINTS, INITIAL_NOTIFICATIONS, INITIAL_PROFILE } from '../data/seedData';
import { generateComplaintId, getDepartmentForCategory } from '../utils/formatters';

const STORAGE_KEYS = {
  complaints: 'nagarsaarthi_complaints_v1',
  notifications: 'nagarsaarthi_notifications_v1',
  profile: 'nagarsaarthi_profile_v1',
  draft: 'nagarsaarthi_draft_v1',
};

const EMPTY_DRAFT: DraftReport = {
  imageUrl: '',
  imageSource: '',
  description: '',
  voiceTranscriptUsed: false,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface CivicContextValue {
  complaints: Complaint[];
  notifications: AppNotification[];
  unreadCount: number;
  profile: CitizenProfile;
  draft: DraftReport;
  updateDraft: (patch: Partial<DraftReport>) => void;
  resetDraft: () => void;
  submitDraftReport: () => Complaint | null;
  supportExistingComplaint: (complaintId: string) => void;
  toggleUpvote: (complaintId: string) => void;
  advanceComplaintStatus: (complaintId: string) => void;
  verifyComplaintResolution: (complaintId: string, verified: boolean, note: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (notificationId: string) => void;
  clearReadNotifications: () => void;
  updateProfile: (patch: Partial<CitizenProfile>) => void;
  setLanguage: (lang: SupportedLanguage) => void;
  completeOnboarding: () => void;
  loginCitizen: (data: { name?: string; email?: string; phone?: string }) => void;
  logoutCitizen: () => void;
  resetDemoData: () => void;
}

const CivicContext = createContext<CivicContextValue | undefined>(undefined);

export const CivicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [complaints, setComplaints] = useState<Complaint[]>(() =>
    readStorage(STORAGE_KEYS.complaints, INITIAL_COMPLAINTS)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [profile, setProfile] = useState<CitizenProfile>(() =>
    readStorage(STORAGE_KEYS.profile, INITIAL_PROFILE)
  );
  const [draft, setDraft] = useState<DraftReport>(() =>
    readStorage(STORAGE_KEYS.draft, EMPTY_DRAFT)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(complaints));
    } catch {
      // ignore storage quota errors
    }
  }, [complaints]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [draft]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const pushNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const created: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [created, ...prev]);
  };

  const updateDraft = (patch: Partial<DraftReport>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const resetDraft = () => {
    setDraft(EMPTY_DRAFT);
  };

  const submitDraftReport = (): Complaint | null => {
    if (!draft.imageUrl || !draft.aiAnalysis || !draft.location) return null;

    const category: IssueCategory = draft.editedCategory ?? draft.aiAnalysis.detectedCategory;
    const severity = draft.editedSeverity ?? draft.aiAnalysis.severity;
    const department = getDepartmentForCategory(category);
    const id = generateComplaintId();
    const nowIso = new Date().toISOString();

    const shortDesc = draft.description.trim();
    const title =
      draft.customTitle?.trim() ||
      (shortDesc.length > 52
        ? `${category} — ${draft.location.landmark}`
        : shortDesc || `${category} at ${draft.location.landmark}`);

    const fullAgentTrace = [
      ...draft.aiAnalysis.agentTrace,
      {
        agentId: 'geo' as const,
        agentName: 'Geo-Intelligence Agent',
        role: 'Ward boundary & landmark resolution',
        inputSummary: `${draft.location.latitude.toFixed(4)}, ${draft.location.longitude.toFixed(4)}`,
        outputSummary: `${draft.location.ward} · ${draft.location.landmark}`,
        confidence: 97,
        durationMs: 185,
        status: 'completed' as const,
        executionMode: 'simulated' as const,
        timestamp: nowIso,
      },
      {
        agentId: 'routing' as const,
        agentName: 'Authority Routing Agent',
        role: 'Simulated municipal wing recommendation',
        inputSummary: `${category} (${severity}) · ${draft.location.ward}`,
        outputSummary: `Routed to ${department}`,
        confidence: 95,
        durationMs: 160,
        status: 'completed' as const,
        executionMode: 'simulated' as const,
        timestamp: nowIso,
      },
      {
        agentId: 'resolution' as const,
        agentName: 'Resolution Tracking Agent',
        role: 'Lifecycle timeline & alert initialization',
        inputSummary: `New ticket ${id}`,
        outputSummary: 'Tracking ledger initialized with citizen notification',
        confidence: 100,
        durationMs: 120,
        status: 'completed' as const,
        executionMode: 'simulated' as const,
        timestamp: nowIso,
      },
    ];

    const newComplaint: Complaint = {
      id,
      title,
      imageUrl: draft.imageUrl,
      category,
      description: shortDesc,
      severity,
      location: draft.location,
      submittedAt: nowIso,
      status: 'Submitted',
      aiAnalysis: {
        ...draft.aiAnalysis,
        detectedCategory: category,
        severity,
        recommendedDepartment: department,
        agentTrace: fullAgentTrace,
      },
      duplicateDetection: draft.duplicateDetection ?? {
        checkedAt: nowIso,
        hasPotentialDuplicates: false,
        matches: [],
        decision: 'unique',
      },
      activityHistory: [
        {
          id: `ev-${Date.now()}-1`,
          timestamp: nowIso,
          title: 'Report Submitted (Prototype Storage)',
          description: `Logged by ${profile.name} with photo evidence and GPS coordinates.`,
          actor: 'Citizen',
          type: 'submission',
        },
        {
          id: `ev-${Date.now()}-2`,
          timestamp: nowIso,
          title: 'Simulated 8-Agent Triage Completed',
          description: `Classified as ${category} (${severity}) · Priority ${draft.aiAnalysis.priorityScore}/100 · ${department}.`,
          actor: 'NagarSaarthi AI Pipeline',
          type: 'ai',
        },
      ],
      supporters: 1,
      upvotedByMe: true,
      reportedByMe: true,
      reporterName: profile.name,
    };

    setComplaints((prev) => [newComplaint, ...prev]);

    pushNotification({
      title: `Report Submitted · ${id}`,
      message: `Your ${category.toLowerCase()} report at ${draft.location.landmark} was saved locally with ${severity} priority (simulated).`,
      type: 'status',
      complaintId: id,
    });

    resetDraft();
    return newComplaint;
  };

  const supportExistingComplaint = (complaintId: string) => {
    const nowIso = new Date().toISOString();
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        return {
          ...c,
          supporters: c.upvotedByMe ? c.supporters : c.supporters + 1,
          upvotedByMe: true,
          reportedByMe: true,
          activityHistory: [
            ...c.activityHistory,
            {
              id: `ev-${Date.now()}`,
              timestamp: nowIso,
              title: 'Duplicate Avoided — Citizen Added Support',
              description: `${profile.name} endorsed this existing report instead of filing a duplicate.`,
              actor: 'Verification Agent',
              type: 'citizen',
            },
          ],
        };
      })
    );

    pushNotification({
      title: `Linked to Existing Report · ${complaintId}`,
      message:
        'You endorsed an existing nearby issue. You will receive simulated progress updates in My Reports.',
      type: 'ai',
      complaintId,
    });

    resetDraft();
  };

  const toggleUpvote = (complaintId: string) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextUpvoted = !c.upvotedByMe;
        return {
          ...c,
          upvotedByMe: nextUpvoted,
          supporters: Math.max(0, c.supporters + (nextUpvoted ? 1 : -1)),
        };
      })
    );
  };

  const advanceComplaintStatus = (complaintId: string) => {
    const order: ComplaintStatus[] = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];
    const nowIso = new Date().toISOString();

    let updatedTitle = '';
    let nextStatusLabel: ComplaintStatus | null = null;

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const idx = order.indexOf(c.status);
        if (idx === -1 || idx >= order.length - 1) return c;

        const nextStatus = order[idx + 1];
        nextStatusLabel = nextStatus;
        updatedTitle = c.title;

        const descMap: Record<ComplaintStatus, string> = {
          Submitted: 'Submitted to prototype ledger.',
          'Under Review': `Assigned to ${c.aiAnalysis.recommendedDepartment} for simulated review.`,
          'In Progress': 'Simulated field inspection and remediation work started.',
          Resolved: 'Work marked Resolved in demonstration workflow. Ready for citizen verification.',
          Verified: 'Verified by citizen.',
        };

        return {
          ...c,
          status: nextStatus,
          resolutionEvidence:
            nextStatus === 'Resolved'
              ? {
                  imageUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
                    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="130" fill="#DCE7E1"/><rect x="0" y="130" width="640" height="230" fill="#4D575C"/><rect x="0" y="130" width="640" height="14" fill="#C4CCC7"/><rect x="190" y="210" width="260" height="72" rx="12" fill="#3B4449" stroke="#647077" stroke-width="3"/><rect x="20" y="20" width="264" height="30" rx="6" fill="#176B45"/><text x="34" y="40" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="13" font-weight="600">RESOLUTION EVIDENCE · SIMULATED</text></svg>`
                  )}`,
                  note: `Remediation completed for ${c.category.toLowerCase()} in demonstration workflow. Awaiting citizen verification.`,
                  submittedAt: nowIso,
                  actor: c.aiAnalysis.recommendedDepartment,
                }
              : c.resolutionEvidence,
          activityHistory: [
            ...c.activityHistory,
            {
              id: `ev-${Date.now()}`,
              timestamp: nowIso,
              title: `Status Moved to ${nextStatus} (Simulated)`,
              description: descMap[nextStatus],
              actor: 'Resolution Tracking Agent',
              type: 'status',
            },
          ],
        };
      })
    );

    if (nextStatusLabel) {
      pushNotification({
        title: `${nextStatusLabel} · ${complaintId}`,
        message:
          nextStatusLabel === 'Resolved'
            ? `"${updatedTitle}" is marked Resolved (simulated). Open the report to verify resolution.`
            : `"${updatedTitle}" progressed to ${nextStatusLabel} in the demonstration workflow.`,
        type: nextStatusLabel === 'Resolved' ? 'verification' : 'status',
        complaintId,
      });
    }
  };

  const verifyComplaintResolution = (complaintId: string, verified: boolean, note: string) => {
    const nowIso = new Date().toISOString();
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        return {
          ...c,
          status: verified ? 'Verified' : 'In Progress',
          citizenVerification: {
            verified,
            note: note.trim() || (verified ? 'Issue confirmed resolved on site.' : 'Issue still requires attention.'),
            verifiedAt: nowIso,
          },
          activityHistory: [
            ...c.activityHistory,
            {
              id: `ev-${Date.now()}`,
              timestamp: nowIso,
              title: verified ? 'Resolution Verified by Citizen' : 'Reopened by Citizen',
              description:
                note.trim() ||
                (verified
                  ? `${profile.name} confirmed that the civic issue has been resolved.`
                  : `${profile.name} reported the issue is not yet fully resolved.`),
              actor: 'Citizen Verification',
              type: 'verification',
            },
          ],
        };
      })
    );

    pushNotification({
      title: verified ? `Resolution Verified · ${complaintId}` : `Report Reopened · ${complaintId}`,
      message: verified
        ? 'Thank you for closing the feedback loop. Resolution Tracking Agent archived this report as Verified.'
        : 'Report returned to In Progress in the demonstration workflow based on your feedback.',
      type: 'verification',
      complaintId,
    });
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  };

  const clearReadNotifications = () => {
    setNotifications((prev) => prev.filter((n) => !n.read));
  };

  const updateProfile = (patch: Partial<CitizenProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const setLanguage = (lang: SupportedLanguage) => {
    setProfile((prev) => ({ ...prev, language: lang }));
  };

  const completeOnboarding = () => {
    setProfile((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  };

  const loginCitizen = (data: { name?: string; email?: string; phone?: string }) => {
    setProfile((prev) => ({
      ...prev,
      name: data.name?.trim() || prev.name,
      email: data.email?.trim() || prev.email,
      phone: data.phone?.trim() || prev.phone,
      isAuthenticated: true,
      hasCompletedOnboarding: true,
    }));
  };

  const logoutCitizen = () => {
    setProfile((prev) => ({ ...prev, isAuthenticated: false }));
  };

  const resetDemoData = () => {
    setComplaints(INITIAL_COMPLAINTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setProfile((prev) => ({
      ...INITIAL_PROFILE,
      isAuthenticated: prev.isAuthenticated,
      hasCompletedOnboarding: prev.hasCompletedOnboarding,
      language: prev.language,
    }));
    setDraft(EMPTY_DRAFT);
  };

  return (
    <CivicContext.Provider
      value={{
        complaints,
        notifications,
        unreadCount,
        profile,
        draft,
        updateDraft,
        resetDraft,
        submitDraftReport,
        supportExistingComplaint,
        toggleUpvote,
        advanceComplaintStatus,
        verifyComplaintResolution,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        clearReadNotifications,
        updateProfile,
        setLanguage,
        completeOnboarding,
        loginCitizen,
        logoutCitizen,
        resetDemoData,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
};

export function useCivic(): CivicContextValue {
  const ctx = useContext(CivicContext);
  if (!ctx) {
    throw new Error('useCivic must be used within a CivicProvider');
  }
  return ctx;
}
