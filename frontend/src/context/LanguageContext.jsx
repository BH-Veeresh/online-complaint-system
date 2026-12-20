import { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORY_LABELS_KN,
  STATUS_LABELS_KN,
  TRANSLATIONS,
  translatePanchayatNameKn,
  translatePlaceKn,
} from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('gp_lang') || 'en');

  useEffect(() => {
    localStorage.setItem('gp_lang', lang);
    document.documentElement.lang = lang === 'kn' ? 'kn' : 'en';
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'kn' : 'en'));

  const t = (key) => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  };

  const tr = (enText, knText) => (lang === 'kn' ? knText : enText);

  const tCategory = (name) => {
    if (lang === 'kn' && name && CATEGORY_LABELS_KN[name]) {
      return CATEGORY_LABELS_KN[name];
    }
    return name;
  };

  const tStatus = (status, fallback) => {
    if (lang === 'kn' && status && STATUS_LABELS_KN[status]) {
      return STATUS_LABELS_KN[status];
    }
    return fallback || status;
  };

  const tPanchayatName = (name) => {
    if (lang === 'kn' && name) {
      return translatePanchayatNameKn(name);
    }
    return name || '';
  };

  const tPlace = (place) => {
    if (lang === 'kn' && place) {
      return translatePlaceKn(place);
    }
    return place || '';
  };

  const tNotificationTitle = (n) => {
    if (lang !== 'kn' || !n) return n?.title || '';
    if ((n.title || '').startsWith('Application Accepted')) {
      return `ಅರ್ಜಿ ಅಂಗೀಕರಿಸಲಾಗಿದೆ (${n.complaintCode})`;
    }
    if ((n.title || '').startsWith('Complaint Resolved')) {
      return `ದೂರು ಪರಿಹರಿಸಲಾಗಿದೆ (${n.complaintCode})`;
    }
    return n.title;
  };

  const tNotificationMessage = (n) => {
    if (lang !== 'kn' || !n) return n?.message || '';
    if ((n.message || '').includes('sincerely consider your complaint')) {
      return `ನಿಮ್ಮ ಅರ್ಜಿ ಸಂಖ್ಯೆ : ${n.complaintCode} ಸಲ್ಲಿಸಲ್ಪಟ್ಟಿದೆ. ನಿಮ್ಮ ಹೆಜ್ಜೆಗೆ ಧನ್ಯವಾದಗಳು, ನಾವು ನಿಮ್ಮ ದೂರನ್ನು ಗಂಭೀರವಾಗಿ ಪರಿಗಣಿಸುತ್ತೇವೆ. ಧನ್ಯವಾದಗಳು!`;
    }
    if ((n.message || '').includes('has been Resolved')) {
      return `ನಿಮ್ಮ ಅರ್ಜಿ ಸಂಖ್ಯೆ : ${n.complaintCode} ಪರಿಹರಿಸಲಾಗಿದೆ.`;
    }
    return n.message;
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        tr,
        tCategory,
        tStatus,
        tPanchayatName,
        tPlace,
        tNotificationTitle,
        tNotificationMessage,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
