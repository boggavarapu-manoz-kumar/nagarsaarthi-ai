import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { BrandLogo } from '../components/BrandLogo';
import { useCivic } from '../context/CivicContext';
import { SupportedLanguage } from '../types/civic';
import { LANGUAGE_LABELS } from '../utils/i18n';

const COUNTRY_CODES = [
  { code: '+91', label: 'IN (+91)' },
  { code: '+1', label: 'US (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+65', label: 'SG (+65)' },
  { code: '+971', label: 'AE (+971)' },
];

type AuthTab = 'login' | 'register';
type LoginMethod = 'mobile' | 'email';

export const AuthScreen: React.FC = () => {
  const navigate = useNavigate();
  const { profile, loginCitizen, setLanguage } = useCivic();

  const [tab, setTab] = useState<AuthTab>('login');
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('mobile');
  const [otpStep, setOtpStep] = useState(false);

  // Mobile Login + OTP state
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('9845024109');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [otpNotice, setOtpNotice] = useState('');
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Email Login state
  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState('demo-citizen-2026');
  const [showPassword, setShowPassword] = useState(false);

  // Registration state
  const [fullName, setFullName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regLanguage, setRegLanguage] = useState<SupportedLanguage>(profile.language);
  const [regPassword, setRegPassword] = useState('');
  const [useDemoPassword, setUseDemoPassword] = useState(true);

  // Inline errors, loading, and legal modal
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (!otpStep || countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpStep, countdown]);

  const clearErrors = () => setErrors({});

  const sanitizeDigits = (val: string) => val.replace(/\D/g, '').slice(0, 10);

  // Step 1: Mobile Continue -> OTP view
  const handleMobileContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = sanitizeDigits(mobile);
    if (digits.length < 10) {
      setErrors({ mobile: 'Enter a valid 10-digit mobile number.' });
      return;
    }
    clearErrors();
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setOtpStep(true);
      setCountdown(30);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpNotice('Simulated OTP ready — enter 123456 (no real SMS sent).');
      window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
    }, 550);
  };

  // OTP input handlers
  const handleOtpChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    clearErrors();

    if (cleaned.length > 1) {
      // Handle pasting 6-digit code
      const next = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        next[i] = cleaned[i] ?? '';
      }
      setOtpDigits(next);
      const focusIdx = Math.min(cleaned.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (cleaned && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleAutofillDemoOtp = () => {
    clearErrors();
    setOtpDigits(['1', '2', '3', '4', '5', '6']);
    otpRefs.current[5]?.focus();
  };

  const handleResendOtp = () => {
    if (countdown > 0) return;
    setCountdown(30);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpNotice('New simulated demo OTP generated: 123456 (no real SMS sent).');
    otpRefs.current[0]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setErrors({ otp: 'Please enter all 6 digits of the demo verification code.' });
      return;
    }
    clearErrors();
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      loginCitizen({
        phone: `${countryCode} ${sanitizeDigits(mobile)}`,
      });
      navigate('/home');
    }, 550);
  };

  // Alternative Email Login
  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    clearErrors();
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      loginCitizen({ email: email.trim() });
      navigate('/home');
    }, 550);
  };

  // Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (sanitizeDigits(regMobile).length < 10) {
      nextErrors.regMobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      nextErrors.regEmail = 'Enter a valid email address.';
    }
    if (!useDemoPassword && regPassword.trim().length < 6) {
      nextErrors.regPassword = 'Create a password of at least 6 characters.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    clearErrors();
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setLanguage(regLanguage);
      loginCitizen({
        name: fullName.trim(),
        phone: `${countryCode} ${sanitizeDigits(regMobile)}`,
        email: regEmail.trim(),
      });
      navigate('/home');
    }, 600);
  };

  // Explicit Demo Login
  const handleDemoLogin = () => {
    clearErrors();
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      loginCitizen({
        name: profile.name || 'Aarav Kulkarni',
        email: profile.email || 'aarav.kulkarni@citizen-demo.in',
        phone: profile.phone || '+91 98450 24109',
      });
      navigate('/home');
    }, 350);
  };

  return (
    <MobileShell showBottomNav={false} showReportFab={false} bgClass="bg-[#F7F9F7]">
      <div className="min-h-full px-5 pt-6 pb-8 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          {/* Top Brand Header */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <BrandLogo size="md" />
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E9F3EE] border border-[#CBE2D6] text-[10px] font-semibold text-[#176B45]">
                Demo Auth
              </span>
            </div>

            <div>
              <h1 className="text-[22px] font-bold text-[#142A3B] tracking-[-0.02em] leading-snug">
                {otpStep
                  ? 'Verify Mobile Number'
                  : tab === 'login'
                  ? 'Welcome to NagarSaarthi AI'
                  : 'Create Citizen Account'}
              </h1>
              <p className="text-xs text-[#758078] mt-1 leading-relaxed">
                {otpStep
                  ? `Enter the 6-digit demo verification code for ${countryCode} ${sanitizeDigits(mobile)}.`
                  : tab === 'login'
                  ? 'Sign in to report civic issues, inspect AI triage, and track resolutions.'
                  : 'Set up your local citizen profile to keep reports and updates synced.'}
              </p>
            </div>
          </div>

          {/* Dedicated OTP Verification State */}
          {otpStep ? (
            <form
              onSubmit={handleVerifyOtp}
              className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-4 shadow-xs animate-fade-up"
            >
              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  clearErrors();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#758078] hover:text-[#142A3B] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change mobile number
              </button>

              {/* Explicit Demo OTP Notice */}
              <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] px-3 py-2.5 flex items-center justify-between gap-2">
                <p className="text-[11px] text-[#176B45] leading-snug">{otpNotice}</p>
                <button
                  type="button"
                  onClick={handleAutofillDemoOtp}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-[#CBE2D6] text-[10.5px] font-semibold text-[#142A3B] hover:bg-[#F7F9F7] cursor-pointer"
                >
                  Fill 123456
                </button>
              </div>

              {/* 6-Digit OTP Boxes */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#142A3B]">
                  6-Digit Verification Code
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      aria-label={`OTP digit ${idx + 1}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`h-12 w-full rounded-xl border text-center text-base font-bold tabular-nums outline-none transition ${
                        errors.otp
                          ? 'border-[#C94C4C] bg-[#FAECEC]/40 text-[#A83838]'
                          : digit
                          ? 'border-[#176B45] bg-[#F4FAF7] text-[#142A3B]'
                          : 'border-[#E7ECE8] bg-[#F7F9F7] text-[#142A3B] focus:border-[#176B45] focus:bg-white'
                      }`}
                    />
                  ))}
                </div>
                {errors.otp && (
                  <p className="text-[11px] font-medium text-[#C94C4C]">{errors.otp}</p>
                )}
              </div>

              {/* Countdown & Resend */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#758078] tabular-nums">
                  {countdown > 0 ? `Resend code in 0:${String(countdown).padStart(2, '0')}` : 'Did not get the demo code?'}
                </span>
                <button
                  type="button"
                  disabled={countdown > 0}
                  onClick={handleResendOtp}
                  className="font-semibold text-[#176B45] disabled:text-[#A3B0A8] cursor-pointer disabled:cursor-not-allowed"
                >
                  Resend Code
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-[#176B45] hover:bg-[#115335] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify &amp; Continue</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <>
              {/* Segmented Login / Register Switch */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#E7ECE8]">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    clearErrors();
                  }}
                  className={`h-9 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    tab === 'login'
                      ? 'bg-white text-[#142A3B] shadow-xs'
                      : 'text-[#758078] hover:text-[#17231D]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    clearErrors();
                  }}
                  className={`h-9 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    tab === 'register'
                      ? 'bg-white text-[#142A3B] shadow-xs'
                      : 'text-[#758078] hover:text-[#17231D]'
                  }`}
                >
                  Register
                </button>
              </div>

              {/* LOGIN FORM */}
              {tab === 'login' ? (
                <div className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-4 shadow-xs">
                  {loginMethod === 'mobile' ? (
                    <form onSubmit={handleMobileContinue} className="space-y-3.5">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#142A3B]">
                          Mobile Number
                        </label>
                        <div className="flex gap-2">
                          <select
                            aria-label="Country code"
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value)}
                            className="h-11 px-2.5 rounded-xl border border-[#E7ECE8] bg-[#F7F9F7] text-xs font-semibold text-[#142A3B] outline-none focus:border-[#176B45] cursor-pointer"
                          >
                            {COUNTRY_CODES.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                          <div
                            className={`flex-1 flex items-center gap-2 h-11 px-3 rounded-xl border transition ${
                              errors.mobile
                                ? 'border-[#C94C4C] bg-[#FAECEC]/30'
                                : 'border-[#E7ECE8] bg-[#F7F9F7] focus-within:border-[#176B45] focus-within:bg-white'
                            }`}
                          >
                            <Smartphone className="w-4 h-4 text-[#758078] shrink-0" />
                            <input
                              type="tel"
                              inputMode="numeric"
                              value={mobile}
                              onChange={(e) => {
                                setMobile(sanitizeDigits(e.target.value));
                                clearErrors();
                              }}
                              placeholder="98450 24109"
                              className="w-full text-sm text-[#17231D] bg-transparent outline-none tabular-nums"
                            />
                          </div>
                        </div>
                        {errors.mobile && (
                          <p className="text-[11px] font-medium text-[#C94C4C]">{errors.mobile}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-11 rounded-xl bg-[#176B45] hover:bg-[#115335] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Preparing Demo OTP...</span>
                          </>
                        ) : (
                          <>
                            <span>Continue</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleEmailLogin} className="space-y-3.5">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#142A3B]">Email Address</label>
                        <div
                          className={`flex items-center gap-2 h-11 px-3 rounded-xl border transition ${
                            errors.email
                              ? 'border-[#C94C4C] bg-[#FAECEC]/30'
                              : 'border-[#E7ECE8] bg-[#F7F9F7] focus-within:border-[#176B45] focus-within:bg-white'
                          }`}
                        >
                          <Mail className="w-4 h-4 text-[#758078] shrink-0" />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              clearErrors();
                            }}
                            placeholder="citizen@example.com"
                            className="w-full text-sm text-[#17231D] bg-transparent outline-none"
                          />
                        </div>
                        {errors.email && (
                          <p className="text-[11px] font-medium text-[#C94C4C]">{errors.email}</p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#142A3B]">Password</label>
                        <div
                          className={`flex items-center gap-2 h-11 px-3 rounded-xl border transition ${
                            errors.password
                              ? 'border-[#C94C4C] bg-[#FAECEC]/30'
                              : 'border-[#E7ECE8] bg-[#F7F9F7] focus-within:border-[#176B45] focus-within:bg-white'
                          }`}
                        >
                          <Lock className="w-4 h-4 text-[#758078] shrink-0" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              clearErrors();
                            }}
                            placeholder="Enter password"
                            className="w-full text-sm text-[#17231D] bg-transparent outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="text-[#758078] hover:text-[#142A3B] cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {errors.password && (
                          <p className="text-[11px] font-medium text-[#C94C4C]">
                            {errors.password}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-11 rounded-xl bg-[#176B45] hover:bg-[#115335] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Signing In...</span>
                          </>
                        ) : (
                          <>
                            <span>Sign In with Email</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  )}

                  {/* Divider & Alternative Login Switch */}
                  <div className="pt-1 border-t border-[#F0F3F1] flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod((m) => (m === 'mobile' ? 'email' : 'mobile'));
                        clearErrors();
                      }}
                      className="text-xs font-semibold text-[#142A3B] hover:text-[#176B45] py-1 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {loginMethod === 'mobile' ? (
                        <>
                          <Mail className="w-3.5 h-3.5 text-[#176B45]" />
                          <span>Use Email Login instead</span>
                        </>
                      ) : (
                        <>
                          <Smartphone className="w-3.5 h-3.5 text-[#176B45]" />
                          <span>Use Mobile OTP instead</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                /* REGISTRATION FORM */
                <form
                  onSubmit={handleRegister}
                  className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3 shadow-xs"
                >
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#142A3B]">Full Name</label>
                    <div
                      className={`flex items-center gap-2 h-10 px-3 rounded-xl border ${
                        errors.fullName
                          ? 'border-[#C94C4C] bg-[#FAECEC]/30'
                          : 'border-[#E7ECE8] bg-[#F7F9F7] focus-within:border-[#176B45] focus-within:bg-white'
                      }`}
                    >
                      <User className="w-4 h-4 text-[#758078] shrink-0" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          clearErrors();
                        }}
                        placeholder="e.g. Priya Deshmukh"
                        className="w-full text-xs text-[#17231D] bg-transparent outline-none"
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-[11px] font-medium text-[#C94C4C]">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#142A3B]">Mobile Number</label>
                    <div className="flex gap-2">
                      <select
                        aria-label="Registration country code"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="h-10 px-2 rounded-xl border border-[#E7ECE8] bg-[#F7F9F7] text-xs font-semibold text-[#142A3B] outline-none"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code}
                          </option>
                        ))}
                      </select>
                      <div
                        className={`flex-1 flex items-center gap-2 h-10 px-3 rounded-xl border ${
                          errors.regMobile
                            ? 'border-[#C94C4C] bg-[#FAECEC]/30'
                            : 'border-[#E7ECE8] bg-[#F7F9F7] focus-within:border-[#176B45] focus-within:bg-white'
                        }`}
                      >
                        <Smartphone className="w-4 h-4 text-[#758078] shrink-0" />
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={regMobile}
                          onChange={(e) => {
                            setRegMobile(sanitizeDigits(e.target.value));
                            clearErrors();
                          }}
                          placeholder="10-digit mobile"
                          className="w-full text-xs text-[#17231D] bg-transparent outline-none tabular-nums"
                        />
                      </div>
                    </div>
                    {errors.regMobile && (
                      <p className="text-[11px] font-medium text-[#C94C4C]">{errors.regMobile}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#142A3B]">Email Address</label>
                    <div
                      className={`flex items-center gap-2 h-10 px-3 rounded-xl border ${
                        errors.regEmail
                          ? 'border-[#C94C4C] bg-[#FAECEC]/30'
                          : 'border-[#E7ECE8] bg-[#F7F9F7] focus-within:border-[#176B45] focus-within:bg-white'
                      }`}
                    >
                      <Mail className="w-4 h-4 text-[#758078] shrink-0" />
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => {
                          setRegEmail(e.target.value);
                          clearErrors();
                        }}
                        placeholder="citizen@example.com"
                        className="w-full text-xs text-[#17231D] bg-transparent outline-none"
                      />
                    </div>
                    {errors.regEmail && (
                      <p className="text-[11px] font-medium text-[#C94C4C]">{errors.regEmail}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#142A3B]">
                      Preferred Language
                    </label>
                    <div className="flex items-center gap-2 h-10 px-3 rounded-xl border border-[#E7ECE8] bg-[#F7F9F7]">
                      <Globe className="w-4 h-4 text-[#176B45] shrink-0" />
                      <select
                        value={regLanguage}
                        onChange={(e) => setRegLanguage(e.target.value as SupportedLanguage)}
                        className="w-full text-xs font-medium text-[#17231D] bg-transparent outline-none cursor-pointer"
                      >
                        {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((code) => (
                          <option key={code} value={code}>
                            {LANGUAGE_LABELS[code].name} ({LANGUAGE_LABELS[code].native})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Password or Demo Account Setup Toggle */}
                  <div className="space-y-2 pt-1">
                    <label className="flex items-center justify-between gap-2 text-xs text-[#142A3B] cursor-pointer">
                      <span className="font-semibold">Quick local demo account (no password)</span>
                      <input
                        type="checkbox"
                        checked={useDemoPassword}
                        onChange={(e) => {
                          setUseDemoPassword(e.target.checked);
                          clearErrors();
                        }}
                        className="accent-[#176B45] w-4 h-4 cursor-pointer"
                      />
                    </label>

                    {!useDemoPassword && (
                      <div className="space-y-1">
                        <div
                          className={`flex items-center gap-2 h-10 px-3 rounded-xl border ${
                            errors.regPassword
                              ? 'border-[#C94C4C] bg-[#FAECEC]/30'
                              : 'border-[#E7ECE8] bg-[#F7F9F7] focus-within:border-[#176B45] focus-within:bg-white'
                          }`}
                        >
                          <Lock className="w-4 h-4 text-[#758078] shrink-0" />
                          <input
                            type="password"
                            value={regPassword}
                            onChange={(e) => {
                              setRegPassword(e.target.value);
                              clearErrors();
                            }}
                            placeholder="Create password (min 6 chars)"
                            className="w-full text-xs text-[#17231D] bg-transparent outline-none"
                          />
                        </div>
                        {errors.regPassword && (
                          <p className="text-[11px] font-medium text-[#C94C4C]">
                            {errors.regPassword}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 rounded-xl bg-[#176B45] hover:bg-[#115335] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer mt-1"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating Profile...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Demo Account</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </>
          )}

          {/* Clearly Labelled Demo Login CTA */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleDemoLogin}
              className="w-full h-11 rounded-xl bg-white border border-[#D4DDD7] hover:bg-[#F1F5F2] text-[#142A3B] text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#176B45]" />
              <span>Demo Login — Enter Prototype Directly</span>
            </button>
            <p className="text-[11px] text-center text-[#758078] leading-snug">
              Demo authentication only. No real SMS or external identity server is used.
            </p>
          </div>
        </div>

        {/* Terms and Privacy Footer Links */}
        <div className="text-center text-[11px] text-[#758078] leading-relaxed">
          By continuing, you agree to NagarSaarthi AI’s{' '}
          <button
            type="button"
            onClick={() => setLegalModal('terms')}
            className="font-semibold text-[#142A3B] underline underline-offset-2 hover:text-[#176B45] cursor-pointer"
          >
            Terms of Use
          </button>{' '}
          and{' '}
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="font-semibold text-[#142A3B] underline underline-offset-2 hover:text-[#176B45] cursor-pointer"
          >
            Privacy Policy
          </button>
          .
        </div>
      </div>

      {/* Functional Terms / Privacy Modal Sheet */}
      {legalModal && (
        <div className="fixed inset-0 z-50 bg-[#142A3B]/45 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[358px] bg-white rounded-2xl border border-[#E7ECE8] p-4 space-y-3 shadow-xl animate-fade-up">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#142A3B]">
                {legalModal === 'terms' ? 'Prototype Terms of Use' : 'Prototype Privacy Notice'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg hover:bg-[#F7F9F7] flex items-center justify-center text-[#758078] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#4A5850] leading-relaxed">
              {legalModal === 'terms'
                ? 'NagarSaarthi AI is a demonstration civic-intelligence prototype. Civic reports, OTP codes, and AI triage outputs are simulated locally for product evaluation and are not filed with any government body.'
                : 'All profile details, uploaded photos, and civic reports remain stored locally in your browser storage. You can erase all demonstration data at any time from Profile & Settings.'}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="w-full h-10 rounded-xl bg-[#142A3B] text-white text-xs font-semibold cursor-pointer"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </MobileShell>
  );
};
