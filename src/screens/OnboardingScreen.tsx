import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown, Globe } from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { BrandLogo } from '../components/BrandLogo';
import { useCivic } from '../context/CivicContext';
import { LANGUAGE_LABELS } from '../utils/i18n';
import { SupportedLanguage } from '../types/civic';

/** Slide 1 Visual: Smartphone camera capturing a pothole on a city road */
const CaptureIllustration: React.FC = () => (
  <svg viewBox="0 0 320 220" fill="none" className="w-full h-full" aria-hidden="true">
    <rect width="320" height="220" rx="20" fill="#F2F7F4" />
    {/* Subtle city road backdrop */}
    <rect x="20" y="138" width="280" height="62" rx="12" fill="#DCE4E0" />
    <line
      x1="38"
      y1="169"
      x2="282"
      y2="169"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeDasharray="16 14"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Smartphone frame */}
    <rect
      x="94"
      y="20"
      width="132"
      height="182"
      rx="22"
      fill="#142A3B"
      stroke="#0F2130"
      strokeWidth="2"
    />
    <rect x="102" y="30" width="116" height="162" rx="15" fill="#FFFFFF" />
    {/* Camera viewport inside phone */}
    <rect x="108" y="42" width="104" height="114" rx="10" fill="#465157" />
    {/* Road horizon & buildings in camera preview */}
    <rect x="108" y="42" width="104" height="34" rx="10" fill="#D5E2EA" />
    <rect x="118" y="52" width="18" height="24" rx="2" fill="#A9B9C2" />
    <rect x="140" y="47" width="22" height="29" rx="2" fill="#93A7B3" />
    <rect x="180" y="54" width="22" height="22" rx="2" fill="#AFC0C9" />
    {/* Pothole on asphalt */}
    <ellipse cx="160" cy="118" rx="30" ry="12" fill="#232B30" />
    <ellipse cx="160" cy="120" rx="22" ry="8" fill="#4C6978" />
    <ellipse cx="158" cy="121" rx="14" ry="4.5" fill="#7394A6" opacity="0.75" />
    {/* Viewfinder brackets */}
    <path d="M122 100V92H130" stroke="#86D9AD" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M198 100V92H190" stroke="#86D9AD" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M122 134V142H130" stroke="#86D9AD" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M198 134V142H190" stroke="#86D9AD" strokeWidth="2.5" strokeLinecap="round" />
    {/* Shutter button bar */}
    <circle cx="160" cy="174" r="11" fill="#E9F3EE" stroke="#176B45" strokeWidth="2" />
    <circle cx="160" cy="174" r="7" fill="#176B45" />
    {/* Floating GPS Tag Badge */}
    <rect
      x="194"
      y="36"
      width="98"
      height="34"
      rx="10"
      fill="#FFFFFF"
      stroke="#DCE6DF"
      strokeWidth="1.5"
    />
    <circle cx="211" cy="53" r="8" fill="#E9F3EE" />
    <circle cx="211" cy="53" r="3.5" fill="#176B45" />
    <rect x="225" y="47" width="54" height="5" rx="2.5" fill="#142A3B" />
    <rect x="225" y="56" width="38" height="4" rx="2" fill="#8D9992" />
  </svg>
);

/** Slide 2 Visual: Photograph transforming into structured civic issue information */
const IntelligenceIllustration: React.FC = () => (
  <svg viewBox="0 0 320 220" fill="none" className="w-full h-full" aria-hidden="true">
    <rect width="320" height="220" rx="20" fill="#F2F7F4" />
    {/* Left: Input Photo Card */}
    <rect
      x="20"
      y="50"
      width="92"
      height="120"
      rx="14"
      fill="#FFFFFF"
      stroke="#DCE6DF"
      strokeWidth="1.5"
    />
    <rect x="28" y="58" width="76" height="68" rx="9" fill="#465157" />
    <rect x="28" y="58" width="76" height="22" rx="9" fill="#D5E2EA" />
    <ellipse cx="66" cy="103" rx="20" ry="8" fill="#232B30" />
    <ellipse cx="66" cy="104" rx="14" ry="5" fill="#5D7D8C" />
    <rect x="30" y="136" width="52" height="5" rx="2.5" fill="#142A3B" />
    <rect x="30" y="146" width="68" height="4" rx="2" fill="#99A59E" />
    <rect x="30" y="154" width="44" height="4" rx="2" fill="#C4CFC8" />

    {/* Center Transformation Nodes */}
    <path
      d="M114 110H142"
      stroke="#176B45"
      strokeWidth="2"
      strokeDasharray="4 4"
      strokeLinecap="round"
    />
    <circle cx="152" cy="110" r="14" fill="#176B45" />
    <path
      d="M148 110L151 113L157 107"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M166 110C178 110 176 62 190 62" stroke="#176B45" strokeWidth="1.8" opacity="0.65" />
    <path d="M166 110H190" stroke="#176B45" strokeWidth="1.8" opacity="0.85" />
    <path d="M166 110C178 110 176 158 190 158" stroke="#176B45" strokeWidth="1.8" opacity="0.65" />

    {/* Right: 3 Structured Output Cards */}
    {/* Card 1: Category */}
    <rect
      x="192"
      y="36"
      width="108"
      height="44"
      rx="11"
      fill="#FFFFFF"
      stroke="#DCE6DF"
      strokeWidth="1.5"
    />
    <rect x="202" y="46" width="38" height="5" rx="2.5" fill="#758078" />
    <rect x="202" y="57" width="72" height="7" rx="3.5" fill="#142A3B" />
    <circle cx="284" cy="58" r="5" fill="#176B45" />

    {/* Card 2: Severity */}
    <rect
      x="192"
      y="88"
      width="108"
      height="44"
      rx="11"
      fill="#FFFFFF"
      stroke="#DCE6DF"
      strokeWidth="1.5"
    />
    <rect x="202" y="98" width="44" height="5" rx="2.5" fill="#758078" />
    <rect x="202" y="109" width="54" height="12" rx="6" fill="#FBF4E7" stroke="#F1DCB3" />
    <rect x="210" y="113.5" width="38" height="3.5" rx="1.75" fill="#D99A32" />

    {/* Card 3: Duplicate Check */}
    <rect
      x="192"
      y="140"
      width="108"
      height="44"
      rx="11"
      fill="#FFFFFF"
      stroke="#CBE2D6"
      strokeWidth="1.5"
    />
    <rect x="202" y="150" width="52" height="5" rx="2.5" fill="#758078" />
    <rect x="202" y="161" width="66" height="12" rx="6" fill="#E9F3EE" />
    <rect x="210" y="165.5" width="50" height="3.5" rx="1.75" fill="#176B45" />
  </svg>
);

/** Slide 3 Visual: Complaint status timeline */
const TimelineIllustration: React.FC = () => (
  <svg viewBox="0 0 320 220" fill="none" className="w-full h-full" aria-hidden="true">
    <rect width="320" height="220" rx="20" fill="#F2F7F4" />
    {/* Main Timeline Card */}
    <rect
      x="34"
      y="20"
      width="252"
      height="180"
      rx="16"
      fill="#FFFFFF"
      stroke="#DCE6DF"
      strokeWidth="1.5"
    />
    {/* Header row inside card */}
    <rect x="52" y="34" width="76" height="6" rx="3" fill="#142A3B" />
    <rect x="212" y="31" width="56" height="14" rx="7" fill="#E9F3EE" />
    <rect x="221" y="36.5" width="38" height="3.5" rx="1.75" fill="#176B45" />
    <line x1="52" y1="54" x2="268" y2="54" stroke="#E7ECE8" strokeWidth="1.5" />

    {/* Vertical Timeline Rail */}
    <line x1="66" y1="74" x2="66" y2="174" stroke="#DCE6DF" strokeWidth="2.5" />
    <line x1="66" y1="74" x2="66" y2="140" stroke="#176B45" strokeWidth="2.5" />

    {/* Step 1: Submitted */}
    <circle cx="66" cy="74" r="7" fill="#176B45" />
    <path d="M63 74L65 76L69 72" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="84" y="68" width="72" height="5.5" rx="2.75" fill="#142A3B" />
    <rect x="84" y="77" width="118" height="4" rx="2" fill="#9AA59E" />

    {/* Step 2: AI Triaged & Assigned */}
    <circle cx="66" cy="107" r="7" fill="#176B45" />
    <path d="M63 107L65 109L69 105" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="84" y="101" width="96" height="5.5" rx="2.75" fill="#142A3B" />
    <rect x="84" y="110" width="132" height="4" rx="2" fill="#9AA59E" />

    {/* Step 3: In Progress */}
    <circle cx="66" cy="140" r="7" fill="#176B45" />
    <circle cx="66" cy="140" r="3" fill="#FFFFFF" />
    <rect x="84" y="134" width="84" height="5.5" rx="2.75" fill="#176B45" />
    <rect x="84" y="143" width="110" height="4" rx="2" fill="#758078" />

    {/* Step 4: Citizen Verification */}
    <circle cx="66" cy="173" r="7" fill="#FFFFFF" stroke="#176B45" strokeWidth="2" />
    <rect x="84" y="167" width="108" height="5.5" rx="2.75" fill="#142A3B" opacity="0.55" />
    <rect x="84" y="176" width="90" height="4" rx="2" fill="#B6C0BA" />
  </svg>
);

const SLIDES = [
  {
    id: 'report',
    label: 'Report a Problem',
    title: 'See a Problem? Report It.',
    description: 'Capture civic issues around you with a photograph and location.',
    visual: CaptureIllustration,
  },
  {
    id: 'intelligence',
    label: 'Intelligence at Work',
    title: 'Let Intelligence Understand It.',
    description:
      'AI-powered analysis helps identify the issue, check similar reports and estimate urgency.',
    visual: IntelligenceIllustration,
  },
  {
    id: 'track',
    label: 'Follow Every Update',
    title: 'Your Report. Every Step Tracked.',
    description: 'Follow progress and help verify whether the issue has been resolved.',
    visual: TimelineIllustration,
  },
];

export const OnboardingScreen: React.FC = () => {
  const navigate = useNavigate();
  const { profile, setLanguage, completeOnboarding } = useCivic();
  const [step, setStep] = useState(0);

  // Horizontal swipe gesture tracking (touch + pointer)
  const dragStartX = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  const isLast = step === SLIDES.length - 1;

  const handleFinish = () => {
    completeOnboarding();
    navigate('/auth');
  };

  const handleNext = () => {
    if (isLast) {
      handleFinish();
    } else {
      setStep((prev) => Math.min(SLIDES.length - 1, prev + 1));
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(0, prev - 1));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    setDragOffset(0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    // Clamp subtle rubber-band offset
    setDragOffset(Math.max(-90, Math.min(90, delta)));
  };

  const onPointerUp = () => {
    if (dragStartX.current === null) return;
    if (dragOffset < -42 && step < SLIDES.length - 1) {
      setStep((prev) => prev + 1);
    } else if (dragOffset > 42 && step > 0) {
      setStep((prev) => prev - 1);
    }
    dragStartX.current = null;
    setDragOffset(0);
  };

  return (
    <MobileShell showBottomNav={false} showReportFab={false} bgClass="bg-[#F7F9F7]">
      <div className="min-h-full flex flex-col justify-between px-5 pt-5 pb-6 select-none">
        {/* Top Bar: Brand + Skip */}
        <div className="flex items-center justify-between">
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={handleFinish}
            className="text-xs font-semibold text-[#758078] hover:text-[#142A3B] px-2.5 py-1.5 rounded-lg hover:bg-[#EBF0EC] transition cursor-pointer"
          >
            Skip
          </button>
        </div>

        {/* Horizontal Swipeable Carousel */}
        <div
          className="overflow-hidden my-4 touch-pan-y cursor-grab active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <div
            className="flex transition-transform duration-300 ease-out"
            style={{
              transform: `translateX(calc(-${step * 100}% + ${dragOffset}px))`,
            }}
          >
            {SLIDES.map((slide, idx) => {
              const Visual = slide.visual;
              return (
                <div key={slide.id} className="w-full shrink-0 px-0.5">
                  <div className="bg-white border border-[#E7ECE8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(20,42,59,0.04)] space-y-5">
                    {/* Custom Illustration */}
                    <div className="w-full aspect-[320/220] rounded-2xl overflow-hidden">
                      <Visual />
                    </div>

                    {/* Concise Copy */}
                    <div className="text-center space-y-2 px-2 pb-1">
                      <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#176B45]">
                        0{idx + 1} · {slide.label}
                      </div>
                      <h1 className="text-[22px] font-bold text-[#142A3B] tracking-[-0.02em] leading-snug">
                        {slide.title}
                      </h1>
                      <p className="text-[13.5px] text-[#758078] leading-relaxed">
                        {slide.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Navigation, Progress Indicator & Language Selector */}
        <div className="space-y-4">
          {/* 3-Page Progress Indicator */}
          <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Onboarding steps">
            {SLIDES.map((s, idx) => {
              const active = idx === step;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${idx + 1}: ${s.title}`}
                  onClick={() => setStep(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active ? 'w-7 bg-[#176B45]' : 'w-2 bg-[#CFD8D2] hover:bg-[#B2BFB7]'
                  }`}
                />
              );
            })}
          </div>

          {/* Primary Controls: Back + Next / Get Started */}
          <div className="flex items-center gap-2.5">
            {step > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="h-12 px-4 rounded-xl bg-white border border-[#E7ECE8] hover:bg-[#F1F5F2] text-sm font-semibold text-[#142A3B] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="flex-1 h-12 rounded-xl bg-[#176B45] hover:bg-[#115335] active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_16px_rgba(23,107,69,0.22)]"
            >
              <span>{isLast ? 'Get Started' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Language Selector ("English" default) */}
          <div className="flex items-center justify-center pt-1">
            <label className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#E7ECE8] text-xs font-medium text-[#142A3B] hover:border-[#C5D2C9] transition cursor-pointer">
              <Globe className="w-3.5 h-3.5 text-[#176B45] shrink-0" />
              <select
                aria-label="Select application language"
                value={profile.language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="appearance-none bg-transparent pr-4 text-xs font-semibold text-[#142A3B] outline-none cursor-pointer"
              >
                {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((code) => (
                  <option key={code} value={code}>
                    {code === 'en'
                      ? 'English'
                      : `${LANGUAGE_LABELS[code].name} (${LANGUAGE_LABELS[code].native})`}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#758078] pointer-events-none absolute right-3" />
            </label>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};
