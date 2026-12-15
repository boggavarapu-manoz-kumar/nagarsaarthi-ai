import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  FileSearch,
  MapPin,
  Search,
  SlidersHorizontal,
  ThumbsUp,
  X,
} from 'lucide-react';
import { MobileShell, NotificationBellButton } from '../components/MobileShell';
import { CategoryIcon, SeverityBadge, StatusBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { ComplaintStatus, ISSUE_CATEGORIES, IssueCategory } from '../types/civic';
import { formatRelativeDate } from '../utils/formatters';
import { t } from '../utils/i18n';

const STATUS_FILTERS: Array<'All' | ComplaintStatus> = [
  'All',
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Verified',
];

export const MyReportsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { complaints, profile, resetDraft } = useCivic();

  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | IssueCategory>('All');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (scope === 'mine' && !c.reportedByMe) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.location.ward.toLowerCase().includes(q) ||
          c.location.landmark.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [complaints, scope, statusFilter, categoryFilter, search]);

  const header = (
    <div className="bg-white border-b border-[#E7ECE8] px-4 py-3 flex items-center justify-between">
      <div>
        <h1 className="text-base font-bold text-[#142A3B]">Track My Reports</h1>
        <p className="text-[11px] text-[#758078]">
          {filtered.length} report{filtered.length === 1 ? '' : 's'} shown
        </p>
      </div>
      <NotificationBellButton />
    </div>
  );

  return (
    <MobileShell header={header} showBottomNav showReportFab>
      <div className="px-4 pt-3.5 pb-28 space-y-3.5">
        {/* Scope Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#E7ECE8]">
          <button
            type="button"
            onClick={() => setScope('mine')}
            className={`h-8 rounded-lg text-xs font-semibold transition cursor-pointer ${
              scope === 'mine'
                ? 'bg-white text-[#142A3B] shadow-xs'
                : 'text-[#758078] hover:text-[#17231D]'
            }`}
          >
            My Reports ({complaints.filter((c) => c.reportedByMe).length})
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`h-8 rounded-lg text-xs font-semibold transition cursor-pointer ${
              scope === 'all'
                ? 'bg-white text-[#142A3B] shadow-xs'
                : 'text-[#758078] hover:text-[#17231D]'
            }`}
          >
            All City ({complaints.length})
          </button>
        </div>

        {/* Search + Filter Toggle */}
        <div className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 h-10 px-3 rounded-xl bg-white border border-[#E7ECE8] focus-within:border-[#176B45]">
            <Search className="w-4 h-4 text-[#758078] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(profile.language, 'searchReports')}
              className="w-full text-xs text-[#17231D] bg-transparent outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-[#758078] hover:text-[#17231D] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Toggle category filter"
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition cursor-pointer ${
              showFilters || categoryFilter !== 'All'
                ? 'bg-[#142A3B] text-white border-[#142A3B]'
                : 'bg-white text-[#142A3B] border-[#E7ECE8]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Optional Category Filter */}
        {showFilters && (
          <div className="bg-white border border-[#E7ECE8] rounded-xl p-3 space-y-2 animate-fade-up">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
                Filter by Category
              </span>
              {categoryFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter('All')}
                  className="text-[11px] font-semibold text-[#176B45] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | IssueCategory)}
              className="w-full h-9 px-2.5 rounded-lg bg-[#F7F9F7] border border-[#E7ECE8] text-xs font-medium text-[#17231D] outline-none"
            >
              <option value="All">All Civic Categories</option>
              {ISSUE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Status Chips */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[#176B45] text-white border-[#176B45]'
                    : 'bg-white text-[#758078] border-[#E7ECE8] hover:text-[#17231D]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        {/* Report Cards or Empty State */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E7ECE8] rounded-2xl p-8 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F7F9F7] border border-[#E7ECE8] text-[#758078] flex items-center justify-center">
              <FileSearch className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#142A3B]">No matching reports</h2>
              <p className="text-xs text-[#758078] mt-1 leading-relaxed">
                Try clearing your search or status filter, or capture a new civic issue in your
                ward.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                  setCategoryFilter('All');
                }}
                className="h-9 px-3.5 rounded-lg bg-[#F7F9F7] border border-[#E7ECE8] text-xs font-semibold text-[#142A3B] cursor-pointer"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDraft();
                  navigate('/report/capture');
                }}
                className="h-9 px-3.5 rounded-lg bg-[#176B45] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                Report Issue
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/reports/${item.id}`)}
                className="w-full text-left bg-white border border-[#E7ECE8] hover:border-[#C5D2C9] rounded-2xl p-3.5 space-y-2.5 transition cursor-pointer shadow-[0_1px_2px_rgba(20,42,59,0.03)]"
              >
                <div className="flex gap-3">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E7ECE8]"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#142A3B] tabular-nums">
                        {item.id}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <h3 className="text-[13px] font-semibold text-[#17231D] line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F0F3F1] text-[11px] text-[#758078]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[#142A3B] font-medium shrink-0">
                      <CategoryIcon category={item.category} className="w-3.5 h-3.5 text-[#176B45]" />
                      <span className="truncate max-w-[110px]">{item.category}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.location.landmark}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <SeverityBadge severity={item.severity} />
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <ThumbsUp className="w-3 h-3" />
                      {item.supporters}
                    </span>
                    <span className="tabular-nums">{formatRelativeDate(item.submittedAt)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
};
