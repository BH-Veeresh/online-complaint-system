import { STATUS_META } from '../utils/formatters';
import { useLanguage } from '../context/LanguageContext';

export default function StatusBadge({ status }) {
  const { tStatus } = useLanguage();
  const meta = STATUS_META[status] || {
    label: status || 'Unknown',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {tStatus(status, meta.label)}
    </span>
  );
}
