import { useLanguage } from '../context/LanguageContext';

export default function LoadingSpinner({ label }) {
  const { tr } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-700" />
      <p className="mt-3 text-sm font-medium">{label || tr('Loading...', 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...')}</p>
    </div>
  );
}
