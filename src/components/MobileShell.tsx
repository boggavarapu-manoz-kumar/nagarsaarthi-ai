import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Camera,
  Compass,
  Cpu,
  FileText,
  Home,
  User,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { t } from '../utils/i18n';

interface MobileShellProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
  showReportFab?: boolean;
  header?: React.ReactNode;
  bgClass?: string;
}

export const MobileShell: React.FC<MobileShellProps> = ({
  children,
  showBottomNav = true,
  showReportFab = true,
  header,
  bgClass = 'bg-[#F7F9F7]',
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, resetDraft } = useCivic();

  const navItems = [
    { path: '/home', label: t(profile.language, 'home'), icon: Home },
    { path: '/explore', label: t(profile.language, 'explore'), icon: Compass },
    { path: '/reports', label: t(profile.language, 'myReports'), icon: FileText },
    { path: '/ai', label: t(profile.language, 'ai'), icon: Cpu },
    { path: '/profile', label: t(profile.language, 'profile'), icon: User },
  ];

  const handleStartReport = () => {
    resetDraft();
    navigate('/report/capture');
  };

  return (
    <div className="min-h-screen w-full bg-[#E5EAE7] flex items-center justify-center sm:py-5 sm:px-4">
      <div
        className={`relative w-full sm:w-[390px] h-screen sm:h-[844px] sm:max-h-[94vh] ${bgClass} sm:rounded-[34px] sm:border sm:border-[#D4DDD7] sm:shadow-[0_24px_64px_rgba(20,42,59,0.16)] flex flex-col overflow-hidden`}
      >
        {/* Subtle safe-area top status bar for realistic mobile framing */}
        <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1 text-[11px] font-semibold text-[#17231D] shrink-0 bg-inherit z-20 select-none">
          <span className="tabular-nums">9:41</span>
          <div className="w-20 h-4 rounded-full bg-[#142A3B]/10" />
          <div className="flex items-center gap-1.5 text-[10px] text-[#758078]">
            <span>5G</span>
            <div className="w-5 h-2.5 rounded-[3px] border border-[#17231D]/50 p-[1px] flex items-center">
              <div className="w-3.5 h-full bg-[#176B45] rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Optional Fixed Top Header */}
        {header && <div className="shrink-0 z-20">{header}</div>}

        {/* Scrollable Content Region */}
        <main className="flex-1 mobile-scroll relative">{children}</main>

        {/* Prominent Central Report Issue Floating Action */}
        {showBottomNav && showReportFab && (
          <div className="pointer-events-none absolute bottom-[74px] left-0 right-0 flex justify-center z-30">
            <button
              type="button"
              onClick={handleStartReport}
              aria-label="Report Civic Issue"
              className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#176B45] hover:bg-[#115335] active:scale-[0.98] text-white text-xs font-semibold shadow-[0_8px_20px_rgba(23,107,69,0.34)] border border-white/20 transition cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{t(profile.language, 'reportIssue')}</span>
            </button>
          </div>
        )}

        {/* Consistent 5-Tab Bottom Navigation Bar */}
        {showBottomNav && (
          <nav
            aria-label="Primary Navigation"
            className="shrink-0 bg-white border-t border-[#E7ECE8] px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] z-30"
          >
            <div className="grid grid-cols-5 items-center">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  location.pathname === item.path ||
                  (item.path === '/reports' && location.pathname.startsWith('/reports/'));
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`flex flex-col items-center justify-center gap-1 py-1 rounded-lg transition cursor-pointer ${
                      active ? 'text-[#176B45]' : 'text-[#758078] hover:text-[#17231D]'
                    }`}
                  >
                    <div
                      className={`w-8 h-7 rounded-lg flex items-center justify-center transition ${
                        active ? 'bg-[#E9F3EE]' : 'bg-transparent'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.3 : 1.9} />
                    </div>
                    <span className={`text-[10px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};

export const NotificationBellButton: React.FC = () => {
  const navigate = useNavigate();
  const { unreadCount } = useCivic();
  return (
    <button
      type="button"
      onClick={() => navigate('/notifications')}
      aria-label="Notifications"
      className="relative w-10 h-10 rounded-xl bg-white border border-[#E7ECE8] flex items-center justify-center text-[#142A3B] hover:bg-[#F7F9F7] active:scale-95 transition cursor-pointer"
    >
      <Bell className="w-[18px] h-[18px]" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C94C4C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums border-2 border-white">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  );
};
