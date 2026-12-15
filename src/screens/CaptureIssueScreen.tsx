import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Check,
  Globe,
  Image as ImageIcon,
  Mic,
  Plus,
  RefreshCw,
  Square,
  Trash2,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { ReportFlowHeader } from '../components/ReportFlowHeader';
import { CategoryIcon, SimulationBadge } from '../components/StatusBadges';
import { useCivic } from '../context/CivicContext';
import { SAMPLE_PHOTO_LIST, SAMPLE_PHOTOS } from '../data/samplePhotos';
import { IssueCategory, SupportedLanguage } from '../types/civic';
import { LANGUAGE_LABELS } from '../utils/i18n';

const MAX_DESCRIPTION_CHARS = 400;

interface CategoryCardItem {
  label: string;
  category: IssueCategory;
  hint: string;
}

const CATEGORY_CARDS: CategoryCardItem[] = [
  { label: 'Pothole', category: 'Road Potholes', hint: 'Road craters & pits' },
  { label: 'Damaged Road', category: 'Damaged Roads', hint: 'Cracks & uneven surface' },
  { label: 'Garbage Overflow', category: 'Overflowing Garbage', hint: 'Uncollected waste' },
  { label: 'Blocked Drain', category: 'Blocked Drainage', hint: 'Clogged grates & flooding' },
  { label: 'Broken Streetlight', category: 'Broken Streetlights', hint: 'Dark poles & wiring' },
  { label: 'Water Leakage', category: 'Water Leakage', hint: 'Burst pipes & valves' },
  { label: 'Other', category: 'Damaged Public Infrastructure', hint: 'Footpaths & civic assets' },
];

const SIMULATED_VOICE_SAMPLES: Record<SupportedLanguage, Record<IssueCategory, string>> = {
  en: {
    'Road Potholes':
      'Deep water-filled pothole on the main turning lane near the junction, causing two-wheelers to swerve during rush hour.',
    'Damaged Roads':
      'Severe asphalt cracking and loose gravel along 15 meters of the road after recent trenching work.',
    'Overflowing Garbage':
      'Community waste bin has overflowed onto the pedestrian footpath and has not been cleared for three days.',
    'Blocked Drainage':
      'Stormwater drain grate is completely choked with silt and plastic debris, causing stagnant water across the lane.',
    'Broken Streetlights':
      'Three consecutive streetlamps are non-functional after sunset, making the pedestrian crossing unsafe.',
    'Water Leakage':
      'Clean drinking water is leaking continuously from the underground supply valve near the corner pole.',
    'Damaged Public Infrastructure':
      'Broken concrete footpath slab and bent pedestrian railing creating a tripping hazard near the bus stop.',
  },
  te: {
    'Road Potholes':
      'ప్రధాన మలుపు వద్ద రోడ్డుపై లోతైన గుంత ఏర్పడి నీరు నిండింది, ద్విచక్ర వాహనదారులకు ప్రమాదకరంగా ఉంది.',
    'Damaged Roads':
      'రోడ్డు ఉపరితలం తీవ్రంగా పగిలిపోయి వాహన రాకపోకలకు ఇబ్బంది కలుగుతోంది.',
    'Overflowing Garbage':
      'చెత్త డబ్బా నిండి ఫుట్‌పాత్‌పై చెల్లాచెదురుగా పడి ఉంది, మూడు రోజులుగా శుభ్రం చేయలేదు.',
    'Blocked Drainage':
      'వర్షపు నీటి డ్రైనేజీ పూర్తిగా మూసుకుపోయి రోడ్డుపై నీరు నిలిచింది.',
    'Broken Streetlights':
      'సాయంత్రం తర్వాత మూడు వీధి దీపాలు వెలగడం లేదు.',
    'Water Leakage':
      'మూలలోని పైప్ వాల్వ్ నుండి ఉదయం నుండి నిరంతరం తాగునీరు వృథా అవుతోంది.',
    'Damaged Public Infrastructure':
      'బస్ స్టాప్ వద్ద ఫుట్‌పాత్ స్లాబ్ మరియు రెయిలింగ్ విరిగిపోయాయి.',
  },
  hi: {
    'Road Potholes':
      'मुख्य मोड़ के पास सड़क पर गहरा गड्ढा है जिसमें पानी भरा हुआ है, जिससे दोपहिया वाहनों को खतरा हो रहा है।',
    'Damaged Roads':
      'सड़क की सतह बुरी तरह टूटी हुई है और बजरी बिखरी पड़ी है।',
    'Overflowing Garbage':
      'कूड़ादान भरकर फुटपाथ पर फैल गया है और तीन दिनों से सफाई नहीं हुई है।',
    'Blocked Drainage':
      'नाली पूरी तरह से जाम हो गई है और सड़क पर गंदा पानी जमा हो गया है।',
    'Broken Streetlights':
      'शाम के बाद तीन लगातार स्ट्रीटलाइटें काम नहीं कर रही हैं।',
    'Water Leakage':
      'कोने के पाइप वॉल्व से सुबह से लगातार पीने का पानी बह रहा है।',
    'Damaged Public Infrastructure':
      'बस स्टॉप के पास फुटपाथ की स्लैब और रेलिंग टूट गई है।',
  },
  kn: {
    'Road Potholes':
      'ಮುಖ್ಯ ತಿರುವಿನ ಬಳಿ ರಸ್ತೆಯಲ್ಲಿ ಆಳವಾದ ಗುಂಡಿ ಇದ್ದು ನೀರು ತುಂಬಿದೆ, ದ್ವಿಚಕ್ರ ವಾಹನಗಳಿಗೆ ಅಪಾಯವಾಗುತ್ತಿದೆ.',
    'Damaged Roads':
      'ರಸ್ತೆಯ ಮೇಲ್ಮೈ ತೀವ್ರವಾಗಿ ಹಾನಿಗೊಳಗಾಗಿದ್ದು ವಾಹನ ಸಂಚಾರಕ್ಕೆ ತೊಂದರೆಯಾಗುತ್ತಿದೆ.',
    'Overflowing Garbage':
      'ಕಸದ ತೊಟ್ಟಿ ತುಂಬಿ ಪಾದಚಾರಿ ಮಾರ್ಗದ ಮೇಲೆ ಚೆಲ್ಲಿದೆ, ಮೂರು ದಿನಗಳಿಂದ ಸ್ವಚ್ಛಗೊಳಿಸಿಲ್ಲ.',
    'Blocked Drainage':
      'ಮಳೆನೀರು ಚರಂಡಿ ಸಂಪೂರ್ಣವಾಗಿ ಕಟ್ಟಿಕೊಂಡಿದ್ದು ರಸ್ತೆಯಲ್ಲಿ ನೀರು ನಿಂತಿದೆ.',
    'Broken Streetlights':
      'ಸಂಜೆಯ ನಂತರ ಮೂರು ಬೀದಿ ದೀಪಗಳು ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿಲ್ಲ.',
    'Water Leakage':
      'ಮೂಲೆಯ ಪೈಪ್ ವಾಲ್ವ್‌ನಿಂದ ಬೆಳಿಗ್ಗೆಯಿಂದ ನಿರಂತರವಾಗಿ ನೀರು ಸೋರುತ್ತಿದೆ.',
    'Damaged Public Infrastructure':
      'ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ ಪಾದಚಾರಿ ಮಾರ್ಗ ಮತ್ತು ರೇಲಿಂಗ್ ಮುರಿದುಹೋಗಿದೆ.',
  },
};

export const CaptureIssueScreen: React.FC = () => {
  const navigate = useNavigate();
  const { draft, profile, updateDraft } = useCivic();

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const addAnotherInputRef = useRef<HTMLInputElement | null>(null);

  const [voiceLang, setVoiceLang] = useState<SupportedLanguage>(profile.language);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [showSampleTray, setShowSampleTray] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    image?: string;
    category?: string;
  }>({});

  const allImages = [
    ...(draft.imageUrl ? [draft.imageUrl] : []),
    ...(draft.additionalImages ?? []),
  ];

  // Live timer while simulated voice recording is active
  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  const readImageFile = (file: File, onLoaded: (dataUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePrimaryFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    source: 'camera' | 'gallery'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValidationErrors((prev) => ({ ...prev, image: undefined }));
    readImageFile(file, (dataUrl) => {
      updateDraft({
        imageUrl: dataUrl,
        imageSource: source,
        aiAnalysis: undefined,
      });
    });
    e.target.value = '';
  };

  const handleAddAnotherFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readImageFile(file, (dataUrl) => {
      const existing = draft.additionalImages ?? [];
      updateDraft({
        additionalImages: [...existing, dataUrl].slice(0, 3),
      });
    });
    e.target.value = '';
  };

  const handleRemovePrimaryImage = () => {
    const extras = draft.additionalImages ?? [];
    if (extras.length > 0) {
      updateDraft({
        imageUrl: extras[0],
        additionalImages: extras.slice(1),
        aiAnalysis: undefined,
      });
    } else {
      updateDraft({
        imageUrl: '',
        additionalImages: [],
        imageSource: '',
        aiAnalysis: undefined,
      });
    }
  };

  const handleRemoveExtraImage = (idx: number) => {
    const extras = draft.additionalImages ?? [];
    updateDraft({
      additionalImages: extras.filter((_, i) => i !== idx),
    });
  };

  const handleSelectSample = (category: IssueCategory) => {
    const preset = SAMPLE_PHOTOS[category];
    setValidationErrors({});
    updateDraft({
      imageUrl: preset.imageUrl,
      imageSource: 'sample',
      selectedCategoryHint: category,
      description: draft.description.trim() ? draft.description : preset.defaultDescription,
      aiAnalysis: undefined,
    });
    setShowSampleTray(false);
  };

  const handleToggleRecording = () => {
    if (!isRecording) {
      setRecordingSeconds(0);
      setIsRecording(true);
    } else {
      setIsRecording(false);
      const cat = draft.selectedCategoryHint ?? 'Road Potholes';
      const simulatedTranscript = SIMULATED_VOICE_SAMPLES[voiceLang][cat];
      updateDraft({
        voiceTranscriptPreview: simulatedTranscript,
        voiceTranscriptUsed: true,
        description: draft.description.trim() ? draft.description : simulatedTranscript,
      });
    }
  };

  const handleApplyTranscript = () => {
    if (!draft.voiceTranscriptPreview) return;
    updateDraft({
      description: draft.voiceTranscriptPreview.slice(0, MAX_DESCRIPTION_CHARS),
      voiceTranscriptUsed: true,
    });
  };

  const handleContinue = () => {
    const nextErrors: { image?: string; category?: string } = {};
    if (!draft.imageUrl) {
      nextErrors.image = 'Please capture or upload at least one photo of the issue.';
    }
    if (!draft.selectedCategoryHint) {
      nextErrors.category = 'Please select an issue category before continuing.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setValidationErrors(nextErrors);
      return;
    }

    // Ensure description has a fallback summary if citizen only took a photo & picked category
    if (!draft.description.trim() && draft.selectedCategoryHint) {
      updateDraft({
        description: `${draft.selectedCategoryHint} reported via photo capture.`,
      });
    }

    setValidationErrors({});
    navigate('/report/analysis');
  };

  return (
    <MobileShell
      showBottomNav={false}
      showReportFab={false}
      header={
        <ReportFlowHeader
          title="Report an Issue"
          subtitle="Show us what's happening in your neighbourhood."
          step={1}
          backTo="/home"
        />
      }
    >
      <div className="min-h-full flex flex-col justify-between">
        <div className="px-4 py-4 pb-28 space-y-5">
          {/* Hidden native file inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handlePrimaryFileChange(e, 'camera')}
            className="hidden"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handlePrimaryFileChange(e, 'gallery')}
            className="hidden"
          />
          <input
            ref={addAnotherInputRef}
            type="file"
            accept="image/*"
            onChange={handleAddAnotherFile}
            className="hidden"
          />

          {/* 1. CAPTURE AREA */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
                Photo Evidence <span className="text-[#C94C4C]">*</span>
              </h2>
              <span className="text-[10.5px] font-medium text-[#176B45]">
                Draft saved locally
              </span>
            </div>

            {draft.imageUrl ? (
              <div className="bg-white border border-[#E7ECE8] rounded-2xl overflow-hidden shadow-xs">
                <div className="relative">
                  <img
                    src={draft.imageUrl}
                    alt="Captured civic issue preview"
                    className="w-full h-52 object-cover bg-[#142A3B]"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#142A3B]/85 text-white text-[10.5px] font-semibold capitalize">
                    {allImages.length} photo{allImages.length > 1 ? 's' : ''} attached
                  </span>
                </div>

                {/* Additional thumbnails if user added extra photos */}
                {(draft.additionalImages?.length ?? 0) > 0 && (
                  <div className="px-3 pt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {draft.additionalImages!.map((img, idx) => (
                      <div key={idx} className="relative shrink-0">
                        <img
                          src={img}
                          alt={`Additional evidence ${idx + 2}`}
                          className="w-14 h-14 rounded-lg object-cover border border-[#E7ECE8]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveExtraImage(idx)}
                          aria-label="Remove additional image"
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#C94C4C] text-white flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Primary Photo Actions: Retake · Add Another · Remove */}
                <div className="p-2.5 grid grid-cols-3 gap-2 bg-[#F7F9F7] border-t border-[#E7ECE8]">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="h-9 rounded-lg bg-white border border-[#E7ECE8] text-[11px] font-semibold text-[#142A3B] flex items-center justify-center gap-1 hover:bg-[#F1F5F2] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addAnotherInputRef.current?.click()}
                    className="h-9 rounded-lg bg-white border border-[#E7ECE8] text-[11px] font-semibold text-[#176B45] flex items-center justify-center gap-1 hover:bg-[#E9F3EE] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add More</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePrimaryImage}
                    className="h-9 rounded-lg bg-white border border-[#F0C8C8] text-[11px] font-semibold text-[#C94C4C] flex items-center justify-center gap-1 hover:bg-[#FAECEC] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`bg-white border-2 border-dashed rounded-2xl p-5 text-center space-y-4 ${
                  validationErrors.image ? 'border-[#C94C4C] bg-[#FAECEC]/20' : 'border-[#CFD9D2]'
                }`}
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9F3EE] text-[#176B45] flex items-center justify-center">
                  <Camera className="w-7 h-7" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#142A3B]">Capture the civic issue</p>
                  <p className="text-xs text-[#758078] mt-0.5 leading-relaxed">
                    Take a clear photo with your camera or upload from your device gallery.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="h-12 rounded-xl bg-[#176B45] hover:bg-[#115335] text-white text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Open Camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="h-12 rounded-xl bg-white border border-[#D4DDD7] hover:bg-[#F7F9F7] text-[#142A3B] text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Upload from Gallery</span>
                  </button>
                </div>
              </div>
            )}

            {validationErrors.image && (
              <p className="text-xs font-medium text-[#C94C4C]">{validationErrors.image}</p>
            )}

            {/* Quick Demo Sample Photos Drawer for instant testing */}
            <div>
              <button
                type="button"
                onClick={() => setShowSampleTray((v) => !v)}
                className="text-[11px] font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                {showSampleTray
                  ? 'Hide demonstration sample photos'
                  : 'Need a test photo? Pick a demonstration sample'}
              </button>

              {showSampleTray && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar pt-2 pb-1">
                  {SAMPLE_PHOTO_LIST.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSample(sample.category)}
                      className="shrink-0 w-28 rounded-xl border border-[#E7ECE8] bg-white hover:border-[#176B45] p-1.5 text-left transition cursor-pointer"
                    >
                      <img
                        src={sample.imageUrl}
                        alt={sample.label}
                        className="w-full h-14 object-cover rounded-lg mb-1"
                      />
                      <div className="text-[10px] font-semibold text-[#142A3B] line-clamp-2 leading-tight">
                        {sample.category}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 2. CATEGORY — Selectable Cards */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
                Select Category <span className="text-[#C94C4C]">*</span>
              </h2>
              {draft.selectedCategoryHint && (
                <span className="text-[11px] font-semibold text-[#176B45]">Selected</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CATEGORY_CARDS.map((item) => {
                const selected = draft.selectedCategoryHint === item.category;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setValidationErrors((prev) => ({ ...prev, category: undefined }));
                      updateDraft({
                        selectedCategoryHint: item.category,
                        aiAnalysis: undefined,
                      });
                    }}
                    className={`relative text-left rounded-xl border p-3 flex items-start gap-2.5 transition cursor-pointer ${
                      selected
                        ? 'border-[#176B45] bg-[#E9F3EE] shadow-[0_2px_8px_rgba(23,107,69,0.08)]'
                        : 'border-[#E7ECE8] bg-white hover:border-[#C5D2C9]'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        selected ? 'bg-[#176B45] text-white' : 'bg-[#F2F6F3] text-[#176B45]'
                      }`}
                    >
                      <CategoryIcon category={item.category} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="text-xs font-bold text-[#142A3B] leading-tight">
                        {item.label}
                      </div>
                      <div className="text-[10px] text-[#758078] mt-0.5 truncate">{item.hint}</div>
                    </div>
                    {selected && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#176B45] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {validationErrors.category && (
              <p className="text-xs font-medium text-[#C94C4C]">{validationErrors.category}</p>
            )}
          </section>

          {/* 3. DESCRIPTION WITH CHARACTER COUNTER */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#758078]">
                Description
              </h2>
              <span
                className={`text-[11px] font-medium tabular-nums ${
                  draft.description.length > MAX_DESCRIPTION_CHARS - 30
                    ? 'text-[#D99A32]'
                    : 'text-[#758078]'
                }`}
              >
                {draft.description.length} / {MAX_DESCRIPTION_CHARS}
              </span>
            </div>

            <textarea
              rows={3}
              maxLength={MAX_DESCRIPTION_CHARS}
              value={draft.description}
              onChange={(e) => updateDraft({ description: e.target.value })}
              placeholder="Add helpful context — exact spot, safety impact, or how long it has persisted..."
              className="w-full rounded-xl bg-white border border-[#E7ECE8] focus:border-[#176B45] p-3 text-xs text-[#17231D] placeholder:text-[#9AA59E] outline-none resize-none leading-relaxed"
            />
          </section>

          {/* 4. VOICE REPORT MODULE */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#176B45]" />
                <h2 className="text-xs font-bold text-[#142A3B]">Voice Report</h2>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7F9F7] border border-[#E7ECE8]">
                <Globe className="w-3 h-3 text-[#176B45]" />
                <select
                  aria-label="Voice report language"
                  value={voiceLang}
                  onChange={(e) => setVoiceLang(e.target.value as SupportedLanguage)}
                  className="text-[11px] font-semibold text-[#142A3B] bg-transparent outline-none cursor-pointer"
                >
                  {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_LABELS[code].name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleRecording}
              className={`w-full h-11 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                isRecording
                  ? 'bg-[#FAECEC] border border-[#C94C4C] text-[#A83838]'
                  : 'bg-[#E9F3EE] border border-[#CBE2D6] text-[#176B45] hover:bg-[#DCECE4]'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span className="tabular-nums">
                    Stop Recording (0:{String(recordingSeconds).padStart(2, '0')})
                  </span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>Start Recording ({LANGUAGE_LABELS[voiceLang].name})</span>
                </>
              )}
            </button>

            {draft.voiceTranscriptPreview && (
              <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-3 space-y-2 animate-fade-up">
                <div className="flex items-center justify-between gap-2">
                  <SimulationBadge label="Simulated Transcript Example" />
                  <button
                    type="button"
                    onClick={handleApplyTranscript}
                    className="text-[11px] font-semibold text-[#176B45] hover:underline cursor-pointer"
                  >
                    Copy to description
                  </button>
                </div>
                <p className="text-xs text-[#17231D] leading-relaxed italic">
                  &ldquo;{draft.voiceTranscriptPreview}&rdquo;
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Sticky One-Handed Bottom CTA */}
        <div className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xs border-t border-[#E7ECE8] px-4 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] z-20">
          <button
            type="button"
            onClick={handleContinue}
            className="w-full h-12 rounded-xl bg-[#176B45] hover:bg-[#115335] active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_16px_rgba(23,107,69,0.22)]"
          >
            <span>Continue to AI Analysis</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
