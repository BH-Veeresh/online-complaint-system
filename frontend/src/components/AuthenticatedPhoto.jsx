import { useEffect, useState } from 'react';
import { Image as ImageIcon, Maximize2, X } from 'lucide-react';
import { fetchProtectedPhotoUrl } from '../api/client';
import { useLanguage } from '../context/LanguageContext';

export default function AuthenticatedPhoto({ filename, alt = 'Supporting complaint photograph' }) {
  const { tr } = useLanguage();
  const [objectUrl, setObjectUrl] = useState(null);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl = null;
    if (!filename) return undefined;

    fetchProtectedPhotoUrl(filename)
      .then((url) => {
        createdUrl = url;
        if (active) setObjectUrl(url);
      })
      .catch(() => {
        if (active) setError(tr('Unable to load uploaded photograph.', 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'));
      });

    return () => {
      active = false;
      if (createdUrl && createdUrl.startsWith('blob:')) URL.revokeObjectURL(createdUrl);
    };
  }, [filename]);

  if (!filename) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-500">
        <ImageIcon className="h-5 w-5 text-slate-400" />
        {tr('No supporting photograph was uploaded for this complaint.', 'ಈ ದೂರಿಗೆ ಯಾವುದೇ ಪೋಷಕ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗಿಲ್ಲ.')}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (!objectUrl) {
    return <div className="h-44 w-full animate-pulse rounded-lg bg-slate-100" />;
  }

  return (
    <>
      <div className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <img
          src={objectUrl}
          alt={alt}
          className="max-h-72 w-full object-contain bg-slate-100"
        />
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-900 transition"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          {tr('View Full Image', 'ಪೂರ್ಣ ಚಿತ್ರ ನೋಡಿ')}
        </button>
      </div>

      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setExpanded(false)}
        >
          <div className="relative max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="absolute -top-10 right-0 inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
              Close
            </button>
            <img
              src={objectUrl}
              alt={alt}
              className="max-h-[85vh] rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
