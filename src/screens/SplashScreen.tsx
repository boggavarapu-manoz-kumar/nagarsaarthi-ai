import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileShell } from '../components/MobileShell';
import { BrandMark } from '../components/BrandLogo';
import { useCivic } from '../context/CivicContext';
import { t } from '../utils/i18n';

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const { profile, complaints } = useCivic();
  const [progress, setProgress] = useState(18);
  const [statusLabel, setStatusLabel] = useState('Preparing civic workspace');

  useEffect(() => {
    // Ensure local demonstration data is initialized and persisted on first launch
    if (complaints.length > 0) {
      setStatusLabel('Checking citizen session');
    }

    const t1 = window.setTimeout(() => {
      setProgress(58);
      setStatusLabel(
        profile.isAuthenticated
          ? 'Restoring demo session'
          : profile.hasCompletedOnboarding
          ? 'Opening sign in'
          : 'Starting guided onboarding'
      );
    }, 420);

    const t2 = window.setTimeout(() => {
      setProgress(100);
    }, 980);

    const t3 = window.setTimeout(() => {
      if (profile.isAuthenticated) {
        navigate('/home', { replace: true });
      } else if (profile.hasCompletedOnboarding) {
        navigate('/auth', { replace: true });
      } else {
        navigate('/onboarding', { replace: true });
      }
    }, 1580);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [navigate, profile.hasCompletedOnboarding, profile.isAuthenticated, complaints.length]);

  const handleTapAdvance = () => {
    if (profile.isAuthenticated) {
      navigate('/home', { replace: true });
    } else if (profile.hasCompletedOnboarding) {
      navigate('/auth', { replace: true });
    } else {
      navigate('/onboarding', { replace: true });
    }
  };

  return (
    <MobileShell
      showBottomNav={false}
      showReportFab={false}
      bgClass="bg-[#F6F9F6]"
    >
      <div
        onClick={handleTapAdvance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleTapAdvance();
        }}
        aria-label="NagarSaarthi AI Splash Screen — tap to continue"
        className="relative h-full w-full flex flex-col justify-between px-8 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))] select-none cursor-pointer overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #F5F9F5 58%, #EDF4EE 100%)',
        }}
      >
        {/* Top subtle spacer for balanced vertical proportion */}
        <div className="flex items-center justify-center pt-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/85 border border-[#E3EBE5] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#758078]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#176B45]" />
            Civic Intelligence
          </span>
        </div>

        {/* Center Brand Identity with subtle fade-in + gentle scale */}
        <div className="flex flex-col items-center text-center animate-brand-reveal">
          <div className="mb-6 shadow-[0_14px_34px_rgba(20,42,59,0.09)] rounded-[22px]">
            <BrandMark className="w-[84px] h-[84px]" variant="dark" />
          </div>

          <h1 className="text-[28px] font-bold tracking-[-0.025em] text-[#142A3B] leading-none">
            NagarSaarthi <span className="text-[#176B45]">AI</span>
          </h1>

          <p className="mt-3 text-[13.5px] font-medium tracking-[0.01em] text-[#5B6860]">
            {t(profile.language, 'tagline')}
          </p>

          {/* Short, restrained progress indicator */}
          <div className="mt-9 w-36 space-y-2">
            <div className="h-[3px] w-full rounded-full bg-[#E1E9E3] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#176B45] transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[11px] font-medium text-[#758078] tracking-normal">
              {statusLabel}
            </p>
          </div>
        </div>

        {/* Bottom Civic Footer */}
        <div className="text-center space-y-1.5 pb-1">
          <p className="text-[12.5px] font-medium text-[#142A3B]/80 tracking-tight">
            Building better communities together.
          </p>
          <p className="text-[10px] text-[#758078]">
            Local demonstration prototype
          </p>
        </div>
      </div>
    </MobileShell>
  );
};
