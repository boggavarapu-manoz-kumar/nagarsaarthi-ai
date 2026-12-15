import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { MobileShell, NotificationBellButton } from '../components/MobileShell';
import { InteractiveMap } from '../components/InteractiveMap';
import {
  CategoryIcon,
  SeverityBadge,
  SimulationBadge,
  StatusBadge,
} from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { Complaint, ISSUE_CATEGORIES, IssueCategory } from '../types/civic';

type QuickFilter = 'all' | 'high_priority' | 'in_progress' | 'resolved';

export const ExploreCityScreen: React.FC = () => {
  const navigate = useNavigate();
  const { complaints } = useCivic();

  const [search, setSearch] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | IssueCategory>('All');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(
    complaints[0] ?? null
  );

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (quickFilter === 'high_priority' && c.severity !== 'High' && c.severity !== 'Critical') {
        return false;
      }
      if (quickFilter === 'in_progress' && c.status !== 'In Progress') {
        return false;
      }
      if (quickFilter === 'resolved' && c.status !== 'Resolved' && c.status !== 'Verified') {
        return false;
      }
      if (categoryFilter !== 'All' && c.category !== categoryFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.location.address.toLowerCase().includes(q) ||
          c.location.ward.toLowerCase().includes(q) ||
          c.location.landmark.toLowerCase().includes(q) ||
          c.location.city.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [complaints, quickFilter, categoryFilter, search]);

  const activeSheetComplaint =
    selectedComplaint && filtered.some((c) => c.id === selectedComplaint.id)
      ? selectedComplaint
      : null;

  const mapCenter: [number, number] = activeSheetComplaint
    ? [activeSheetComplaint.location.latitude, activeSheetComplaint.location.longitude]
    : filtered[0]
    ? [filtered[0].location.latitude, filtered[0].location.longitude]
    : [12.9592, 77.6202];

  const header = (
    <div className="bg-white border-b border-[#E7ECE8] px-4 py-3 flex items-center justify-between gap-2">
      <div>
        <h1 className="text-base font-bold text-[#142A3B]">Explore Your City</h1>
        <p className="text-[11px] text-[#758078] tabular-nums">
          {filtered.length} demonstration report{filtered.length === 1 ? '' : 's'} on map
        </p>
      </div>
      <div className="flex items-center gap-2">
        <SimulationBadge label="Demo Data" />
        <NotificationBellButton />
      </div>
    </div>
  );

  return (
    <MobileShell
      header={header}
      showBottomNav
      showReportFab={!activeSheetComplaint}
    >
      <div className="relative w-full h-full min-h-[600px] flex flex-col">
        {/* FULL-SCREEN INTERACTIVE MAP */}
        <div className="absolute inset-0 explore-map-canvas">
          <InteractiveMap
            mode="explore"
            center={mapCenter}
            zoom={12}
            heightClass="h-full rounded-none border-0"
            complaints={filtered}
            activeComplaintId={activeSheetComplaint?.id}
            onSelectComplaint={(c) => setSelectedComplaint(c)}
          />
        </div>

        {/* FLOATING TOP SEARCH + FILTERS OVERLAY */}
        <div className="relative z-[400] px-3 pt-3 space-y-2 pointer-events-none">
          {/* Street / Locality / Area Search Bar */}
          <div className="pointer-events-auto flex items-center gap-2 h-11 px-3.5 rounded-xl bg-white/95 backdrop-blur-xs border border-[#DCE5DF] shadow-[0_4px_16px_rgba(20,42,59,0.1)] focus-within:border-[#176B45]">
            <Search className="w-4 h-4 text-[#758078] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search street, locality or area..."
              className="w-full text-xs text-[#17231D] placeholder:text-[#8C9890] bg-transparent outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="text-[#758078] hover:text-[#142A3B] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills + Category Selector */}
          <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'all', label: 'All Issues' },
                { id: 'high_priority', label: 'High Priority' },
                { id: 'in_progress', label: 'In Progress' },
                { id: 'resolved', label: 'Resolved' },
              ] as const
            ).map((f) => {
              const active = quickFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQuickFilter(f.id)}
                  className={`shrink-0 h-8 px-3 rounded-full text-[11px] font-semibold border shadow-xs transition cursor-pointer ${
                    active
                      ? 'bg-[#142A3B] text-white border-[#142A3B]'
                      : 'bg-white/95 text-[#17231D] border-[#DCE5DF] hover:bg-white'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}

            {/* Category Filter Pill */}
            <label className="relative shrink-0 inline-flex items-center h-8 pl-3 pr-7 rounded-full bg-white/95 border border-[#DCE5DF] shadow-xs text-[11px] font-semibold text-[#176B45] cursor-pointer">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | IssueCategory)}
                className="appearance-none bg-transparent outline-none cursor-pointer"
              >
                <option value="All">Category: All</option>
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#176B45] pointer-events-none absolute right-2" />
            </label>
          </div>
        </div>

        {/* BOTTOM SHEET WHEN A MARKER IS SELECTED */}
        {activeSheetComplaint ? (
          <div className="mt-auto relative z-[450] px-3 pb-3 animate-fade-up">
            <div className="bg-white border border-[#DCE5DF] rounded-2xl p-3.5 shadow-[0_12px_32px_rgba(20,42,59,0.18)] space-y-3">
              {/* Drag handle + Dismiss */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#142A3B] tabular-nums">
                  <CategoryIcon
                    category={activeSheetComplaint.category}
                    className="w-3.5 h-3.5 text-[#176B45]"
                  />
                  <span>{activeSheetComplaint.id}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <SeverityBadge severity={activeSheetComplaint.severity} />
                  <StatusBadge status={activeSheetComplaint.status} />
                  <button
                    type="button"
                    onClick={() => setSelectedComplaint(null)}
                    aria-label="Close issue preview"
                    className="w-6 h-6 rounded-full hover:bg-[#F1F5F2] flex items-center justify-center text-[#758078] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Photo + Title + Location */}
              <div className="flex gap-3">
                <img
                  src={activeSheetComplaint.imageUrl}
                  alt={activeSheetComplaint.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#E7ECE8] bg-[#F7F9F7]"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <h2 className="text-[13px] font-bold text-[#142A3B] line-clamp-2 leading-snug">
                    {activeSheetComplaint.title}
                  </h2>
                  <div className="flex items-start gap-1 text-[11px] text-[#758078]">
                    <MapPin className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                    <span className="line-clamp-2 leading-snug">
                      {activeSheetComplaint.location.address}
                    </span>
                  </div>
                </div>
              </div>

              {/* View Report Action */}
              <button
                type="button"
                onClick={() => navigate(`/reports/${activeSheetComplaint.id}`)}
                className="w-full h-10 rounded-xl bg-[#176B45] hover:bg-[#115335] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <span>View Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-auto relative z-[400] px-3 pb-16 pointer-events-none flex justify-center">
            <div className="pointer-events-auto bg-white/95 backdrop-blur-xs border border-[#DCE5DF] rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[#142A3B] shadow-sm">
              {filtered.length > 0
                ? 'Tap any marker on the map to inspect a report'
                : 'No demo reports match the active filters'}
            </div>
          </div>
        )}
      </div>
    </MobileShell>
  );
};
