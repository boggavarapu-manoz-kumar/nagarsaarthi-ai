import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Construction,
  FileText,
  Map as MapIcon,
  MapPin,
  Trash2,
  Waves,
  Wrench,
} from 'lucide-react';
import { MobileShell, NotificationBellButton } from '../components/MobileShell';
import { InteractiveMap } from '../components/InteractiveMap';
import { PrototypeNoticeBanner } from '../components/PrototypeNoticeBanner';
import { StatusBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { IssueCategory } from '../types/civic';
import { formatRelativeDate } from '../utils/formatters';

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { complaints, profile, resetDraft, updateDraft } = useCivic();

  // Live statistics computed from shared prototype store
  const myReports = complaints.filter((c) => c.reportedByMe);
  const totalReports = myReports.length;
  const inProgressCount = myReports.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = myReports.filter(
    (c) => c.status === 'Resolved' || c.status === 'Verified'
  ).length;
  const awaitingReviewCount = myReports.filter(
    (c) => c.status === 'Submitted' || c.status === 'Under Review'
  ).length;

  const recentThree = (myReports.length >= 3 ? myReports : complaints).slice(0, 3);
  const needsVerification = myReports.find((c) => c.status === 'Resolved');

  const localityLabel = `${profile.ward.includes('—') ? profile.ward.split('—')[1].trim() : profile.ward}, ${profile.city}`;

  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const startReportWithCategory = (category?: IssueCategory) => {
    resetDraft();
    if (category) {
      updateDraft({ selectedCategoryHint: category });
    }
    navigate('/report/capture');
  };

  const quickActions = [
    {
      id: 'road',
      label: 'Report Road Damage',
      sub: 'Potholes & cracks',
      icon: Construction,
      onClick: () => startReportWithCategory('Damaged Roads'),
    },
    {
      id: 'garbage',
      label: 'Report Garbage',
      sub: 'Overflowing waste',
      icon: Trash2,
      onClick: () => startReportWithCategory('Overflowing Garbage'),
    },
    {
      id: 'drainage',
      label: 'Report Drainage',
      sub: 'Blocked drains',
      icon: Waves,
      onClick: () => startReportWithCategory('Blocked Drainage'),
    },
    {
      id: 'explore',
      label: 'Explore Nearby Issues',
      sub: 'Live ward map',
      icon: Compass,
      onClick: () => navigate('/explore'),
    },
  ];

  const activityStats = [
    {
      label: 'Total Reports',
      value: totalReports,
      icon: FileText,
      tone: 'text-[#142A3B]',
      bg: 'bg-[#EBF0F4]',
    },
    {
      label: 'In Progress',
      value: inProgressCount,
      icon: Wrench,
      tone: 'text-[#1B4965]',
      bg: 'bg-[#EBF2F8]',
    },
    {
      label: 'Resolved',
      value: resolvedCount,
      icon: CheckCircle2,
      tone: 'text-[#176B45]',
      bg: 'bg-[#E9F3EE]',
    },
    {
      label: 'Awaiting Review',
      value: awaitingReviewCount,
      icon: Clock,
      tone: 'text-[#9E6B16]',
      bg: 'bg-[#FBF4E7]',
    },
  ];

  const header = (
    <div className="bg-white border-b border-[#E7ECE8] px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {/* User Profile Image / Avatar */}
        <button
          type="button"
          onClick={() => navigate('/profile')}
          aria-label="Open profile"
          className="relative w-10 h-10 rounded-full bg-[#142A3B] text-white text-xs font-bold flex items-center justify-center shrink-0 ring-2 ring-[#E9F3EE] overflow-hidden cursor-pointer"
        >
          <span>{initials}</span>
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#176B45] border-2 border-white" />
        </button>

        {/* Greeting + Selected Locality */}
        <div className="min-w-0">
          <div className="text-[14px] font-bold text-[#142A3B] leading-tight">
            Good evening!
          </div>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#758078] hover:text-[#176B45] mt-0.5 max-w-full cursor-pointer"
          >
            <MapPin className="w-3 h-3 text-[#176B45] shrink-0" />
            <span className="truncate">{localityLabel}</span>
          </button>
        </div>
      </div>

      <NotificationBellButton />
    </div>
  );

  return (
    <MobileShell header={header} showBottomNav showReportFab>
      <div className="px-4 pt-4 pb-28 space-y-5">
        {/* HERO SECTION */}
        <section className="rounded-2xl bg-white border border-[#E7ECE8] p-5 shadow-[0_6px_22px_rgba(20,42,59,0.04)] space-y-4">
          <div className="space-y-1.5">
            <h1 className="text-[21px] font-bold text-[#142A3B] tracking-[-0.02em] leading-snug">
              Let&apos;s make your neighbourhood better.
            </h1>
            <p className="text-[13px] text-[#758078] leading-relaxed">
              Report a problem and help your community take action.
            </p>
          </div>

          <button
            type="button"
            onClick={() => startReportWithCategory()}
            className="w-full h-[52px] rounded-xl bg-[#176B45] hover:bg-[#115335] active:scale-[0.99] text-white text-sm font-semibold px-4 flex items-center justify-between transition cursor-pointer shadow-[0_8px_18px_rgba(23,107,69,0.24)]"
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </span>
              <span>Report an Issue</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-white/90">
              <MapPin className="w-3.5 h-3.5" />
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </section>

        {/* Citizen Verification Nudge when a report is awaiting verification */}
        {needsVerification && (
          <button
            type="button"
            onClick={() => navigate(`/reports/${needsVerification.id}`)}
            className="w-full text-left rounded-xl bg-[#E9F3EE] border border-[#C5E0D2] px-3.5 py-3 flex items-center justify-between gap-2.5 hover:bg-[#E1EFE8] transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#176B45] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#142A3B]">
                  Verify Resolution · {needsVerification.id}
                </div>
                <p className="text-[11px] text-[#3E5649] truncate">
                  {needsVerification.title}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#176B45] shrink-0" />
          </button>
        )}

        {/* MY ACTIVITY — 4 Compact Statistics */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
              My Activity
            </h2>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
            >
              View reports
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {activityStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => navigate('/reports')}
                  className="text-left bg-white border border-[#E7ECE8] hover:border-[#CFDAD3] rounded-xl p-3 flex items-center gap-3 transition cursor-pointer"
                >
                  <div
                    className={`w-9 h-9 rounded-lg ${stat.bg} ${stat.tone} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-lg font-bold text-[#142A3B] leading-none tabular-nums">
                      {stat.value}
                    </div>
                    <div className="text-[11px] text-[#758078] mt-1 truncate">{stat.label}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* QUICK ACTIONS */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-2.5">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={action.onClick}
                  className="text-left bg-white border border-[#E7ECE8] hover:border-[#176B45] hover:bg-[#F7FBF8] rounded-xl p-3.5 space-y-2 transition cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#E9F3EE] text-[#176B45] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#142A3B] leading-snug">
                      {action.label}
                    </div>
                    <div className="text-[10.5px] text-[#758078] mt-0.5">{action.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* RECENT REPORTS — 3 Complaint Cards */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
              Recent Reports
            </h2>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
            >
              See all
            </button>
          </div>

          <div className="space-y-2.5">
            {recentThree.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/reports/${item.id}`)}
                className="w-full text-left bg-white border border-[#E7ECE8] hover:border-[#C7D4CC] rounded-2xl p-3 flex gap-3 transition cursor-pointer shadow-[0_1px_2px_rgba(20,42,59,0.03)]"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E7ECE8] bg-[#F7F9F7]"
                />
                <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[13px] font-semibold text-[#142A3B] line-clamp-1 leading-snug">
                      {item.title}
                    </h3>
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-[#758078] mt-1">
                    <MapPin className="w-3 h-3 shrink-0 text-[#176B45]" />
                    <span className="truncate">{item.location.landmark}, {item.location.city}</span>
                  </div>

                  <div className="flex items-center justify-between text-[10.5px] text-[#758078] mt-1 tabular-nums">
                    <span>{item.id}</span>
                    <span>{formatRelativeDate(item.submittedAt)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* NEARBY ISSUES — Compact Map Preview + View Map */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
              Nearby Issues
            </h2>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>View Map</span>
            </button>
          </div>

          <div className="bg-white border border-[#E7ECE8] rounded-2xl p-2.5 space-y-2.5">
            <InteractiveMap
              mode="explore"
              center={[12.9592, 77.6202]}
              zoom={11}
              heightClass="h-40"
              complaints={complaints}
              onSelectComplaint={(c) => navigate(`/reports/${c.id}`)}
            />
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] text-[#758078]">
                <strong className="font-semibold text-[#142A3B] tabular-nums">
                  {complaints.length}
                </strong>{' '}
                mapped reports in Bengaluru
              </span>
              <button
                type="button"
                onClick={() => navigate('/explore')}
                className="h-8 px-3 rounded-lg bg-[#142A3B] hover:bg-[#1C384E] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition cursor-pointer"
              >
                <span>View Map</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        <PrototypeNoticeBanner compact />
      </div>
    </MobileShell>
  );
};
