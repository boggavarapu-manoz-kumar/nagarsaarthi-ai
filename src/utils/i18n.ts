import { SupportedLanguage } from '../types/civic';

export const LANGUAGE_LABELS: Record<SupportedLanguage, { name: string; native: string }> = {
  en: { name: 'English', native: 'English' },
  te: { name: 'Telugu', native: 'తెలుగు' },
  hi: { name: 'Hindi', native: 'हिन्दी' },
  kn: { name: 'Kannada', native: 'ಕನ್ನಡ' },
};

type TranslationKey =
  | 'tagline'
  | 'home'
  | 'explore'
  | 'myReports'
  | 'ai'
  | 'profile'
  | 'reportIssue'
  | 'greeting'
  | 'reportCardTitle'
  | 'reportCardSub'
  | 'quickCategories'
  | 'recentActivity'
  | 'viewAll'
  | 'searchReports'
  | 'prototypeNotice';

const TRANSLATIONS: Record<SupportedLanguage, Record<TranslationKey, string>> = {
  en: {
    tagline: 'Your City. Your Voice. Your Impact.',
    home: 'Home',
    explore: 'Explore',
    myReports: 'My Reports',
    ai: 'AI',
    profile: 'Profile',
    reportIssue: 'Report Issue',
    greeting: 'Good day',
    reportCardTitle: 'Spot a civic issue nearby?',
    reportCardSub: 'Capture a photo for instant AI triage, location tagging & tracking.',
    quickCategories: 'Supported Civic Categories',
    recentActivity: 'Recent Civic Reports',
    viewAll: 'View all',
    searchReports: 'Search by ID, issue, or ward...',
    prototypeNotice: 'Demonstration prototype — local storage & simulated AI only.',
  },
  te: {
    tagline: 'మీ నగరం. మీ గళం. మీ ప్రభావం.',
    home: 'హోమ్',
    explore: 'అన్వేషించు',
    myReports: 'నా రిపోర్టులు',
    ai: 'ఏఐ',
    profile: 'ప్రొఫైల్',
    reportIssue: 'సమస్య రిపోర్ట్',
    greeting: 'నమస్కారం',
    reportCardTitle: 'సమీపంలో పౌర సమస్య కనిపించిందా?',
    reportCardSub: 'తక్షణ ఏఐ విశ్లేషణ, లొకేషన్ ట్యాగింగ్ మరియు ట్రాకింగ్ కోసం ఫోటో తీయండి.',
    quickCategories: 'మద్దతు ఉన్న పౌర విభాగాలు',
    recentActivity: 'ఇటీవలి పౌర రిపోర్టులు',
    viewAll: 'అన్నీ చూడండి',
    searchReports: 'ఐడి, సమస్య లేదా వార్డు వెతకండి...',
    prototypeNotice: 'డెమో ప్రోటోటైప్ — లోకల్ స్టోరేజ్ మరియు సిమ్యులేటెడ్ ఏఐ మాత్రమే.',
  },
  hi: {
    tagline: 'आपका शहर। आपकी आवाज़। आपका प्रभाव।',
    home: 'होम',
    explore: 'खोजें',
    myReports: 'मेरी रिपोर्ट',
    ai: 'एआई',
    profile: 'प्रोफ़ाइल',
    reportIssue: 'समस्या दर्ज करें',
    greeting: 'नमस्ते',
    reportCardTitle: 'आसपास कोई नागरिक समस्या देखी?',
    reportCardSub: 'तुरंत एआई विश्लेषण, लोकेशन टैगिंग और ट्रैकिंग के लिए फ़ोटो लें।',
    quickCategories: 'समर्थित नागरिक श्रेणियाँ',
    recentActivity: 'हाल की नागरिक रिपोर्ट्स',
    viewAll: 'सभी देखें',
    searchReports: 'आईडी, समस्या या वार्ड खोजें...',
    prototypeNotice: 'डेमो प्रोटोटाइप — स्थानीय डेटा और सिम्युलेटेड एआई।',
  },
  kn: {
    tagline: 'ನಿಮ್ಮ ನಗರ. ನಿಮ್ಮ ಧ್ವನಿ. ನಿಮ್ಮ ಪ್ರಭಾವ.',
    home: 'ಮುಖಪುಟ',
    explore: 'ಅನ್ವೇಷಿಸಿ',
    myReports: 'ನನ್ನ ವರದಿಗಳು',
    ai: 'ಎಐ',
    profile: 'ಪ್ರೊಫೈಲ್',
    reportIssue: 'ಸಮಸ್ಯೆ ವರದಿ',
    greeting: 'ನಮಸ್ಕಾರ',
    reportCardTitle: 'ಸಮೀಪದಲ್ಲಿ ನಾಗರಿಕ ಸಮಸ್ಯೆ ಕಂಡಿದೆಯೇ?',
    reportCardSub: 'ತ್ವರಿತ ಎಐ ವಿಶ್ಲೇಷಣೆ, ಸ್ಥಳ ಟ್ಯಾಗಿಂಗ್ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್‌ಗಾಗಿ ಫೋಟೋ ತೆಗೆಯಿರಿ.',
    quickCategories: 'ಬೆಂಬಲಿತ ನಾಗರಿಕ ವಿಭಾಗಗಳು',
    recentActivity: 'ಇತ್ತೀಚಿನ ನಾಗರಿಕ ವರದಿಗಳು',
    viewAll: 'ಎಲ್ಲಾ ನೋಡಿ',
    searchReports: 'ಐಡಿ, ಸಮಸ್ಯೆ ಅಥವಾ ವಾರ್ಡ್ ಹುಡುಕಿ...',
    prototypeNotice: 'ಡೆಮೊ ಪ್ರೋಟೋಟೈಪ್ — ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಸಿಮ್ಯುಲೇಟೆಡ್ ಎಐ ಮಾತ್ರ.',
  },
};

export function t(lang: SupportedLanguage, key: TranslationKey): string {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key];
}
