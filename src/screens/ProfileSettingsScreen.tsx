import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronRight,
  Code2,
  FileText,
  Globe,
  Info,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Shield,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { MobileShell, NotificationBellButton } from '../components/MobileShell';
import { useCivic } from '../context/CivicContext';
import { SupportedLanguage } from '../types/civic';

type ActiveModal =
  | null
  | 'edit_profile'
  | 'change_phone'
  | 'location_perm'
  | 'personal_info'
  | 'privacy_policy'
  | 'about'
  | 'github'
  | 'terms'
  | 'logout_confirm';

const PREFERRED_LANGUAGES: Array<{ code: SupportedLanguage; name: string; native: string }> = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
];

export const ProfileSettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    profile,
    complaints,
    updateProfile,
    setLanguage,
    resetDemoData,
    logoutCitizen,
  } = useCivic();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [toast, setToast] = useState('');

  // Form states for Edit Profile & Change Phone
  const [editName, setEditName] = useState(profile.name);
  const [editEmail, setEditEmail] = useState(profile.email);
  const [editWard, setEditWard] = useState(profile.ward);
  const [editCity, setEditCity] = useState(profile.city);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [formError, setFormError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Live Activity Stats from shared demo data
  const myReports = complaints.filter((c) => c.reportedByMe);
  const totalReports = myReports.length;
  const resolvedReports = myReports.filter(
    (c) => c.status === 'Resolved' || c.status === 'Verified'
  ).length;
  const activeReports = totalReports - resolvedReports;

  const initials = profile.name
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const localityDisplay = `${
    profile.ward.includes('—') ? profile.ward.split('—')[1].trim() : profile.ward
  }, ${profile.city}`;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2400);
  };

  const openEditProfile = () => {
    setEditName(profile.name);
    setEditEmail(profile.email);
    setEditWard(profile.ward);
    setEditCity(profile.city);
    setFormError('');
    setActiveModal('edit_profile');
  };

  const openChangePhone = () => {
    setEditPhone(profile.phone);
    setFormError('');
    setActiveModal('change_phone');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!editEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    updateProfile({
      name: editName.trim(),
      email: editEmail.trim(),
      ward: editWard.trim() || profile.ward,
      city: editCity.trim() || profile.city,
    });
    setActiveModal(null);
    showToast('Profile details updated.');
  };

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    if (editPhone.replace(/\D/g, '').length < 10) {
      setFormError('Enter a valid mobile number (at least 10 digits).');
      return;
    }
    updateProfile({ phone: editPhone.trim() });
    setActiveModal(null);
    showToast('Mobile number updated (demo profile).');
  };

  const handleConfirmLogout = () => {
    setActiveModal(null);
    logoutCitizen();
    navigate('/auth', { replace: true });
  };

  const header = (
    <div className="bg-white border-b border-[#E7ECE8] px-4 py-3 flex items-center justify-between">
      <div>
        <h1 className="text-base font-bold text-[#142A3B]">Profile &amp; Settings</h1>
        <p className="text-[11px] text-[#758078]">Account, preferences &amp; prototype info</p>
      </div>
      <NotificationBellButton />
    </div>
  );

  return (
    <MobileShell header={header} showBottomNav showReportFab={false}>
      <div className="px-4 py-4 pb-10 space-y-4">
        {toast && (
          <div className="rounded-xl bg-[#E9F3EE] border border-[#CBE2D6] px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#176B45] animate-fade-up">
            <Check className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* PROFILE HEADER */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3.5 shadow-xs">
          <div className="flex items-start gap-3.5">
            {/* Profile Image Avatar */}
            <div className="relative w-14 h-14 rounded-2xl bg-[#142A3B] text-white font-bold text-lg flex items-center justify-center shrink-0 ring-2 ring-[#E9F3EE]">
              {initials}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#176B45] border-2 border-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="text-[15px] font-bold text-[#142A3B] truncate">{profile.name}</h2>
              <div className="flex items-center gap-1.5 text-xs text-[#758078]">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#758078] tabular-nums">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{profile.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#176B45] pt-0.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{localityDisplay}</span>
              </div>
            </div>
          </div>

          {/* MY ACTIVITY: Total · Resolved · Active */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F0F3F1] text-center">
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] py-2.5 px-2 hover:border-[#C5D2C9] transition cursor-pointer"
            >
              <div className="text-base font-bold text-[#142A3B] tabular-nums">{totalReports}</div>
              <div className="text-[10px] font-medium text-[#758078] mt-0.5">Total Reports</div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] py-2.5 px-2 hover:border-[#C5D2C9] transition cursor-pointer"
            >
              <div className="text-base font-bold text-[#176B45] tabular-nums">
                {resolvedReports}
              </div>
              <div className="text-[10px] font-medium text-[#758078] mt-0.5">Resolved</div>
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] py-2.5 px-2 hover:border-[#C5D2C9] transition cursor-pointer"
            >
              <div className="text-base font-bold text-[#D99A32] tabular-nums">{activeReports}</div>
              <div className="text-[10px] font-medium text-[#758078] mt-0.5">Active</div>
            </button>
          </div>
        </section>

        {/* ACCOUNT */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-[#F0F3F1] text-[11px] font-bold uppercase tracking-wider text-[#758078]">
            Account
          </div>
          <div className="divide-y divide-[#F0F3F1]">
            <button
              type="button"
              onClick={openEditProfile}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <User className="w-4 h-4 text-[#176B45]" />
                Edit Profile
              </span>
              <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
            </button>

            <button
              type="button"
              onClick={openChangePhone}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <Smartphone className="w-4 h-4 text-[#176B45]" />
                Change Phone Number
              </span>
              <span className="flex items-center gap-1 text-[11px] text-[#758078] tabular-nums">
                {profile.phone}
                <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
              </span>
            </button>

            <div className="px-4 py-3 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <Globe className="w-4 h-4 text-[#176B45]" />
                Preferred Language
              </span>
              <span className="text-[11px] font-semibold text-[#176B45]">
                {PREFERRED_LANGUAGES.find((l) => l.code === profile.language)?.name ?? 'English'}
              </span>
            </div>
          </div>
        </section>

        {/* PREFERENCES: English · Telugu · Hindi */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-2.5 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">
            Preferences · Language
          </div>
          <div className="grid grid-cols-3 gap-2">
            {PREFERRED_LANGUAGES.map((lang) => {
              const active = profile.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    showToast(`Language switched to ${lang.name}.`);
                  }}
                  className={`py-2.5 px-2 rounded-xl border text-center transition cursor-pointer ${
                    active
                      ? 'bg-[#176B45] text-white border-[#176B45] shadow-xs'
                      : 'bg-[#F7F9F7] text-[#142A3B] border-[#E7ECE8] hover:border-[#C5D2C9]'
                  }`}
                >
                  <div className="text-xs font-bold">{lang.native}</div>
                  <div className={`text-[10px] mt-0.5 ${active ? 'text-white/80' : 'text-[#758078]'}`}>
                    {lang.name}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* NOTIFICATIONS */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#758078]">
            <Bell className="w-3.5 h-3.5 text-[#176B45]" />
            <span>Notifications</span>
          </div>

          {(
            [
              { key: 'statusUpdates', label: 'Status updates', sub: 'Timeline milestones & assignments' },
              { key: 'aiInsights', label: 'Report updates', sub: 'AI triage & resolution verification' },
              { key: 'nearbyAlerts', label: 'Community alerts', sub: 'High-priority issues in your ward' },
            ] as const
          ).map((pref) => {
            const enabled = profile.notificationsEnabled[pref.key];
            return (
              <div key={pref.key} className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#142A3B]">{pref.label}</div>
                  <div className="text-[10.5px] text-[#758078]">{pref.sub}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={pref.label}
                  onClick={() =>
                    updateProfile({
                      notificationsEnabled: {
                        ...profile.notificationsEnabled,
                        [pref.key]: !enabled,
                      },
                    })
                  }
                  className={`w-10 h-6 rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                    enabled ? 'bg-[#176B45]' : 'bg-[#CFD8D2]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </section>

        {/* PRIVACY */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-[#F0F3F1] text-[11px] font-bold uppercase tracking-wider text-[#758078]">
            Privacy
          </div>
          <div className="divide-y divide-[#F0F3F1]">
            <button
              type="button"
              onClick={() => setActiveModal('location_perm')}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <MapPin className="w-4 h-4 text-[#176B45]" />
                Location permissions
              </span>
              <span className="flex items-center gap-1 text-[11px] text-[#758078]">
                On-demand
                <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                setActiveModal('personal_info');
              }}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <Lock className="w-4 h-4 text-[#176B45]" />
                Personal information &amp; Demo data
              </span>
              <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('privacy_policy')}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <Shield className="w-4 h-4 text-[#176B45]" />
                Privacy policy
              </span>
              <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
            </button>
          </div>
        </section>

        {/* ABOUT */}
        <section className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-[#F0F3F1] text-[11px] font-bold uppercase tracking-wider text-[#758078]">
            About
          </div>
          <div className="divide-y divide-[#F0F3F1]">
            <button
              type="button"
              onClick={() => setActiveModal('about')}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <Info className="w-4 h-4 text-[#176B45]" />
                About NagarSaarthi AI
              </span>
              <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
            </button>

            <div className="px-4 py-3 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <FileText className="w-4 h-4 text-[#758078]" />
                App version
              </span>
              <span className="text-xs font-semibold text-[#758078] tabular-nums">
                v1.0.0 (Prototype)
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveModal('github')}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <Code2 className="w-4 h-4 text-[#142A3B]" />
                GitHub repository
              </span>
              <span className="flex items-center gap-1 text-[11px] text-[#758078]">
                Demo info
                <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('terms')}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#FAFBF9] transition cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#142A3B]">
                <FileText className="w-4 h-4 text-[#176B45]" />
                Terms and conditions
              </span>
              <ChevronRight className="w-4 h-4 text-[#9AA59E]" />
            </button>
          </div>
        </section>

        {/* LOGOUT */}
        <button
          type="button"
          onClick={() => setActiveModal('logout_confirm')}
          className="w-full h-12 rounded-2xl bg-white border border-[#F0C8C8] hover:bg-[#FAECEC] text-[#C94C4C] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* INTERACTIVE MODALS & DIALOGS */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-[#142A3B]/45 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[358px] bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3.5 shadow-xl animate-fade-up">
            {/* Edit Profile Modal */}
            {activeModal === 'edit_profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#142A3B]">Edit Profile</h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="w-8 h-8 rounded-lg hover:bg-[#F7F9F7] flex items-center justify-center text-[#758078] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">
                    Selected Locality / Ward
                  </label>
                  <input
                    type="text"
                    value={editWard}
                    onChange={(e) => setEditWard(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">City</label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                  />
                </div>

                {formError && <p className="text-xs font-medium text-[#C94C4C]">{formError}</p>}

                <button
                  type="submit"
                  className="w-full h-10 rounded-xl bg-[#176B45] hover:bg-[#115335] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Profile
                </button>
              </form>
            )}

            {/* Change Phone Modal */}
            {activeModal === 'change_phone' && (
              <form onSubmit={handleSavePhone} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#142A3B]">Change Phone Number</h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="w-8 h-8 rounded-lg hover:bg-[#F7F9F7] flex items-center justify-center text-[#758078] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#758078] leading-relaxed">
                  Updates your mobile number in local prototype storage. No real SMS verification is
                  triggered.
                </p>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+91 98450 24109"
                  className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none tabular-nums"
                />
                {formError && <p className="text-xs font-medium text-[#C94C4C]">{formError}</p>}
                <button
                  type="submit"
                  className="w-full h-10 rounded-xl bg-[#176B45] hover:bg-[#115335] text-white text-xs font-semibold cursor-pointer"
                >
                  Update Number
                </button>
              </form>
            )}

            {/* Personal Info & Reset Demo Data Modal */}
            {activeModal === 'personal_info' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#142A3B]">
                    Personal Information &amp; Demo Data
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="w-8 h-8 rounded-lg hover:bg-[#F7F9F7] flex items-center justify-center text-[#758078] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#4A5850] leading-relaxed">
                  All profile fields, uploaded photos, and civic reports are stored exclusively in
                  your browser&apos;s local storage for this demonstration prototype.
                </p>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full h-10 rounded-xl bg-[#FBF4E7] border border-[#F1DCB3] text-[#8A5D12] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Demo Data
                  </button>
                ) : (
                  <div className="rounded-xl bg-[#FAECEC] border border-[#F0C8C8] p-3 space-y-2">
                    <p className="text-xs text-[#A83838] font-medium">
                      Restore initial sample complaints and notifications?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="h-9 rounded-lg bg-white border border-[#E7ECE8] text-xs font-semibold text-[#142A3B] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoData();
                          setConfirmReset(false);
                          setActiveModal(null);
                          showToast('Demo data restored to initial state.');
                        }}
                        className="h-9 rounded-lg bg-[#C94C4C] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Info Modals (Location Perm, Privacy Policy, About, GitHub, Terms) */}
            {(activeModal === 'location_perm' ||
              activeModal === 'privacy_policy' ||
              activeModal === 'about' ||
              activeModal === 'github' ||
              activeModal === 'terms') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#142A3B]">
                    {activeModal === 'location_perm' && 'Location Permissions'}
                    {activeModal === 'privacy_policy' && 'Privacy Policy (Prototype)'}
                    {activeModal === 'about' && 'About NagarSaarthi AI'}
                    {activeModal === 'github' && 'GitHub Repository (Demo)'}
                    {activeModal === 'terms' && 'Terms and Conditions'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="w-8 h-8 rounded-lg hover:bg-[#F7F9F7] flex items-center justify-center text-[#758078] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-[#4A5850] leading-relaxed">
                  {activeModal === 'location_perm' &&
                    'NagarSaarthi AI requests GPS location permission only when you tap "Use Current Location" on the Location Intelligence screen. You can always drag the map pin or enter an address manually.'}
                  {activeModal === 'privacy_policy' &&
                    'This demonstration prototype operates locally in your browser. No citizen data, photos, or complaints are sent to external servers or government portals.'}
                  {activeModal === 'about' &&
                    'NagarSaarthi AI ("Your City. Your Voice. Your Impact.") is a civic-intelligence mobile prototype demonstrating photo reporting, simulated 8-agent triage, duplicate screening, and transparent citizen verification.'}
                  {activeModal === 'github' &&
                    'Demonstration-only link: No public remote repository URL is configured for this local prototype build.'}
                  {activeModal === 'terms' &&
                    'All AI analyses, priority scores, duplicate matches, and municipal department routing labels shown in this app are simulated for demonstration purposes only.'}
                </p>

                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="w-full h-10 rounded-xl bg-[#142A3B] text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}

            {/* Logout Confirmation Dialog */}
            {activeModal === 'logout_confirm' && (
              <div className="space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FAECEC] text-[#C94C4C] flex items-center justify-center shrink-0">
                    <LogOut className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#142A3B]">Log out of NagarSaarthi AI?</h2>
                    <p className="text-xs text-[#758078] mt-1 leading-relaxed">
                      Your saved demonstration reports will remain stored locally on this device
                      when you sign back in.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-10 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] text-xs font-semibold text-[#142A3B] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmLogout}
                    className="h-10 rounded-xl bg-[#C94C4C] hover:bg-[#B23E3E] text-white text-xs font-semibold cursor-pointer"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </MobileShell>
  );
};
