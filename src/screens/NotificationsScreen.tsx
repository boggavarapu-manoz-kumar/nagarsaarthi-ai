import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BellOff,
  Building2,
  Check,
  CheckCheck,
  CheckCircle2,
  Cpu,
  FileCheck2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { useCivic } from '../context/CivicContext';
import { AppNotification } from '../types/civic';
import { formatRelativeDate } from '../utils/formatters';

type DateGroupKey = 'Today' | 'Yesterday' | 'Earlier';

function getDateGroup(isoString: string): DateGroupKey {
  const date = new Date(isoString);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const targetTime = date.getTime();

  if (targetTime >= startOfToday) return 'Today';
  if (targetTime >= startOfYesterday) return 'Yesterday';
  return 'Earlier';
}

function getNotificationIcon(n: AppNotification) {
  const titleLower = n.title.toLowerCase();
  if (titleLower.includes('created') || titleLower.includes('submitted')) {
    return <FileCheck2 className="w-4 h-4 text-[#176B45]" />;
  }
  if (titleLower.includes('ai') || n.type === 'ai') {
    return <Cpu className="w-4 h-4 text-[#142A3B]" />;
  }
  if (titleLower.includes('assigned')) {
    return <Building2 className="w-4 h-4 text-[#142A3B]" />;
  }
  if (titleLower.includes('resolution')) {
    return <ShieldCheck className="w-4 h-4 text-[#176B45]" />;
  }
  if (titleLower.includes('verification') || n.type === 'verification') {
    return <CheckCircle2 className="w-4 h-4 text-[#176B45]" />;
  }
  return <RefreshCw className="w-4 h-4 text-[#D99A32]" />;
}

export const NotificationsScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearReadNotifications,
  } = useCivic();

  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const visibleNotifications = useMemo(
    () => (showUnreadOnly ? notifications.filter((n) => !n.read) : notifications),
    [notifications, showUnreadOnly]
  );

  const grouped = useMemo(() => {
    const groups: Record<DateGroupKey, AppNotification[]> = {
      Today: [],
      Yesterday: [],
      Earlier: [],
    };
    visibleNotifications.forEach((n) => {
      groups[getDateGroup(n.timestamp)].push(n);
    });
    return groups;
  }, [visibleNotifications]);

  const handleOpenComplaint = (n: AppNotification) => {
    markNotificationRead(n.id);
    if (n.complaintId) {
      navigate(`/reports/${n.complaintId}`);
    }
  };

  const header = (
    <div className="bg-white border-b border-[#E7ECE8] px-4 py-3 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="Go back"
        className="w-9 h-9 rounded-xl border border-[#E7ECE8] flex items-center justify-center text-[#17231D] hover:bg-[#F7F9F7] cursor-pointer shrink-0"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>

      <div className="text-center flex-1">
        <h1 className="text-[15px] font-bold text-[#142A3B]">Notifications</h1>
        <p className="text-[11px] text-[#758078] tabular-nums">
          {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        </p>
      </div>

      <button
        type="button"
        onClick={markAllNotificationsRead}
        disabled={unreadCount === 0}
        aria-label="Mark all as read"
        title="Mark all as read"
        className="h-9 px-2.5 rounded-xl border border-[#E7ECE8] flex items-center gap-1 text-[11px] font-semibold text-[#176B45] hover:bg-[#E9F3EE] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shrink-0"
      >
        <CheckCheck className="w-3.5 h-3.5" />
        <span>Read all</span>
      </button>
    </div>
  );

  const groupOrder: DateGroupKey[] = ['Today', 'Yesterday', 'Earlier'];

  return (
    <MobileShell header={header} showBottomNav showReportFab={false}>
      <div className="px-4 py-4 pb-10 space-y-4">
        {/* Top Filter & Clear Bar */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between gap-2">
            <div className="flex p-0.5 rounded-xl bg-[#E7ECE8]">
              <button
                type="button"
                onClick={() => setShowUnreadOnly(false)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  !showUnreadOnly ? 'bg-white text-[#142A3B] shadow-xs' : 'text-[#758078]'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setShowUnreadOnly(true)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  showUnreadOnly ? 'bg-white text-[#142A3B] shadow-xs' : 'text-[#758078]'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            {notifications.some((n) => n.read) && (
              <button
                type="button"
                onClick={clearReadNotifications}
                className="text-[11px] font-semibold text-[#758078] hover:text-[#C94C4C] cursor-pointer"
              >
                Clear read
              </button>
            )}
          </div>
        )}

        {/* EMPTY STATE */}
        {visibleNotifications.length === 0 ? (
          <div className="bg-white border border-[#E7ECE8] rounded-3xl p-8 text-center space-y-3.5 mt-4 shadow-xs">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9F3EE] border border-[#CBE2D6] text-[#176B45] flex items-center justify-center">
              <BellOff className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#142A3B]">
                {showUnreadOnly ? 'No unread notifications' : 'No notifications yet'}
              </h2>
              <p className="text-xs text-[#758078] leading-relaxed max-w-[260px] mx-auto">
                {showUnreadOnly
                  ? 'You have read all updates from your civic reports.'
                  : 'Updates will appear here automatically as you file reports, track status milestones, and verify resolutions.'}
              </p>
            </div>
            <div className="pt-1 flex items-center justify-center gap-2">
              {showUnreadOnly ? (
                <button
                  type="button"
                  onClick={() => setShowUnreadOnly(false)}
                  className="h-9 px-4 rounded-xl bg-[#142A3B] text-white text-xs font-semibold cursor-pointer"
                >
                  Show All Notifications
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="h-9 px-4 rounded-xl bg-[#176B45] text-white text-xs font-semibold cursor-pointer"
                >
                  Back to Home
                </button>
              )}
            </div>
          </div>
        ) : (
          /* GROUPED SECTIONS: Today · Yesterday · Earlier */
          <div className="space-y-4">
            {groupOrder.map((groupKey) => {
              const items = grouped[groupKey];
              if (items.length === 0) return null;

              return (
                <section key={groupKey} className="space-y-2">
                  <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#758078] px-1">
                    {groupKey}
                  </h2>

                  <div className="space-y-2">
                    {items.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-2xl border p-3.5 transition ${
                          n.read
                            ? 'bg-white border-[#E7ECE8]'
                            : 'bg-[#F3FAF6] border-[#CBE2D6] shadow-[0_1px_3px_rgba(23,107,69,0.06)]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Icon */}
                          <button
                            type="button"
                            onClick={() => handleOpenComplaint(n)}
                            className="w-9 h-9 rounded-xl bg-white border border-[#E7ECE8] flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            {getNotificationIcon(n)}
                          </button>

                          {/* Content */}
                          <div
                            onClick={() => handleOpenComplaint(n)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') handleOpenComplaint(n);
                            }}
                            className="min-w-0 flex-1 space-y-1 cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-xs font-bold text-[#142A3B] leading-snug">
                                {n.title}
                              </h3>
                              {!n.read && (
                                <span
                                  aria-label="Unread"
                                  className="w-2 h-2 rounded-full bg-[#176B45] shrink-0 mt-1"
                                />
                              )}
                            </div>

                            <p className="text-[11.5px] text-[#4A5850] leading-relaxed">
                              {n.message}
                            </p>

                            <div className="flex items-center justify-between pt-1.5">
                              <span className="text-[10px] text-[#758078] tabular-nums">
                                {formatRelativeDate(n.timestamp)}
                              </span>

                              <div
                                className="flex items-center gap-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {!n.read && (
                                  <button
                                    type="button"
                                    onClick={() => markNotificationRead(n.id)}
                                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#176B45] hover:underline cursor-pointer"
                                  >
                                    <Check className="w-3 h-3" />
                                    Mark read
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => deleteNotification(n.id)}
                                  aria-label="Clear notification"
                                  className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[#758078] hover:text-[#C94C4C] cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                  Clear
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </MobileShell>
  );
};
