import { CheckCircle2, Clock } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';
import StatusBadge from './StatusBadge';
import { useLanguage } from '../context/LanguageContext';

export default function ComplaintTimeline({ history = [] }) {
  const { tr } = useLanguage();
  if (!history.length) {
    return <p className="text-sm text-slate-500">{tr('No status history recorded yet.', 'ಇನ್ನೂ ಯಾವುದೇ ಸ್ಥಿತಿಗತಿ ಇತಿಹಾಸ ದಾಖಲಾಗಿಲ್ಲ.')}</p>;
  }

  return (
    <ol className="relative border-l-2 border-slate-200 ml-3 space-y-6 py-1">
      {history.map((item, idx) => {
        const isLast = idx === history.length - 1;
        return (
          <li key={item.id || idx} className="ml-6">
            <span
              className={`absolute -left-[11px] flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white ${
                isLast ? 'bg-blue-700 text-white' : 'bg-blue-100 text-blue-700'
              }`}
            >
              {isLast ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3 w-3" />}
            </span>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={item.status} />
              <span className="text-xs text-slate-500">{formatDateTime(item.changedAt)}</span>
            </div>
            {item.remarks && (
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">{item.remarks}</p>
            )}
            <p className="mt-1 text-xs text-slate-500">
              {tr('Updated by', 'ನವೀಕರಿಸಿದವರು')}{' '}
              <span className="font-medium text-slate-700">{item.updatedByName}</span> (
              {item.updatedByRole === 'ADMIN'
                ? tr('Panchayat Official', 'ಪಂಚಾಯಿತಿ ಅಧಿಕಾರಿ')
                : tr('Citizen', 'ನಾಗರಿಕ')}
              )
            </p>
          </li>
        );
      })}
    </ol>
  );
}
