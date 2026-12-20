import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Inbox,
  Clock,
  Wrench,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import { DashboardSkeleton } from '../../components/SkeletonLoaders';
import PanchayatRankingWidget from '../../components/PanchayatRankingWidget';
import apiClient, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/formatters';
import karnatakaEmblem from '../../assets/karnataka-emblem.jpg';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { tr, tCategory, tPanchayatName } = useLanguage();
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient.get('/admin/dashboard'),
      apiClient.get('/admin/complaints'),
    ])
      .then(([statsRes, listRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setRecentComplaints(listRes.data.slice(0, 6));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, tr('Failed to load admin dashboard metrics.', 'ಆಡಳಿತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮಾಹಿತಿ ಲೋಡ್ ಮಾಡಲು ವಿಫಲವಾಗಿದೆ.')));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.panchayatId]);

  const cards = [
    {
      label: tr('Total Complaints', 'ಒಟ್ಟು ದೂರುಗಳು'),
      value: stats?.totalComplaints ?? 0,
      icon: ClipboardList,
      accent: 'bg-blue-50 text-blue-700',
    },
    {
      label: tr('New Complaints', 'ಹೊಸ ದೂರುಗಳು'),
      value: stats?.newComplaints ?? 0,
      icon: Inbox,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: tr('Pending Complaints', 'ಬಾಕಿ ಇರುವ ದೂರುಗಳು'),
      value: stats?.pendingComplaints ?? 0,
      icon: Clock,
      accent: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: tr('In-Progress Complaints', 'ಪ್ರಗತಿಯಲ್ಲಿರುವ ದೂರುಗಳು'),
      value: stats?.inProgressComplaints ?? 0,
      icon: Wrench,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: tr('Resolved Complaints', 'ಪರಿಹರಿಸಲಾದ ದೂರುಗಳು'),
      value: stats?.resolvedComplaints ?? 0,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="gov-card p-5 sm:p-6 bg-white border border-amber-200 border-t-4 border-t-amber-500 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={karnatakaEmblem}
            alt={tr('Government of Karnataka Emblem', 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಲಾಂಛನ')}
            className="h-14 w-14 sm:h-16 sm:w-16 rounded-full object-cover bg-white border border-amber-200 shadow-sm shrink-0"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900">
                {tr('Admin / Village Official Dashboard', 'ಆಡಳಿತ / ಗ್ರಾಮ ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್')}
              </h1>
              {user?.panchayatCode && (
                <span className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                  {tPanchayatName(user.panchayatName)} (<span className="font-mono">{user.panchayatCode}</span>)
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 mt-0.5">
              {tr(
                'Showing complaints registered exclusively in your Gram Panchayat office',
                'ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ಮಾತ್ರ ನೋಂದಾಯಿಸಲಾದ ದೂರುಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ'
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/reports" className="btn-secondary">
            {tr('View Reports', 'ವರದಿಗಳನ್ನು ನೋಡಿ')}
          </Link>
          <Link to="/admin/complaints" className="btn-primary">
            {tr('Manage All Complaints', 'ಎಲ್ಲಾ ದೂರುಗಳನ್ನು ನಿರ್ವಹಿಸಿ')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <DashboardSkeleton statCards={5} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="gov-card p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {card.label}
                    </p>
                    <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
                  </div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="gov-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {tr('Latest Submitted Grievances', 'ಇತ್ತೀಚೆಗೆ ಸಲ್ಲಿಕೆಯಾದ ದೂರುಗಳು')}
                </h2>
                <p className="text-xs text-slate-500">
                  {tr('Recent entries requiring verification or action', 'ಪರಿಶೀಲನೆ ಅಥವಾ ಕ್ರಮದ ಅಗತ್ಯವಿರುವ ಇತ್ತೀಚಿನ ದೂರುಗಳು')}
                </p>
              </div>
              <Link to="/admin/complaints" className="text-sm font-semibold text-blue-700 hover:underline">
                {tr('View All →', 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ →')}
              </Link>
            </div>

            {recentComplaints.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                {tr('No complaints recorded yet.', 'ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳು ದಾಖಲಾಗಿಲ್ಲ.')}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">{tr('Complaint ID', 'ದೂರು ಸಂಖ್ಯೆ')}</th>
                      <th className="px-6 py-3">{tr('Gram Panchayat', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ')}</th>
                      <th className="px-6 py-3">{tr('Title & Category', 'ಶೀರ್ಷಿಕೆ ಮತ್ತು ವರ್ಗ')}</th>
                      <th className="px-6 py-3">{tr('Citizen', 'ನಾಗರಿಕರು')}</th>
                      <th className="px-6 py-3">{tr('Village', 'ಗ್ರಾಮ')}</th>
                      <th className="px-6 py-3">{tr('Submitted', 'ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ')}</th>
                      <th className="px-6 py-3">{tr('Status', 'ಸ್ಥಿತಿ')}</th>
                      <th className="px-6 py-3 text-right">{tr('Action', 'ಕ್ರಮ')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {recentComplaints.map((c) => (
                      <tr key={c.complaintCode} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-6 py-3.5 font-mono text-xs font-semibold text-blue-700">
                          {c.complaintCode}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5">
                          <div className="text-xs font-semibold text-slate-800">{tPanchayatName(c.panchayatName)}</div>
                          <div className="font-mono text-[11px] text-slate-500">{c.panchayatCode}</div>
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="font-medium text-slate-900 max-w-xs truncate">{c.title}</div>
                          <div className="text-xs text-slate-500">{tCategory(c.categoryName)}</div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-slate-700">{c.citizenName}</td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">{c.villageName}</td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                          {formatDate(c.submittedAt)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-right">
                          <Link
                            to={`/admin/complaints/${c.complaintCode}`}
                            className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition"
                          >
                            {tr('Manage', 'ನಿರ್ವಹಿಸಿ')}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <PanchayatRankingWidget
            limit={5}
            highlightPanchayatId={user?.panchayatId}
            title={tr('Gram Panchayat Office Performance Rankings', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಕಾರ್ಯಕ್ಷಮತೆ ಶ್ರೇಯಾಂಕ')}
            subtitle={tr('Live resolution percentage comparison across all Gram Panchayat offices', 'ಎಲ್ಲಾ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳ ನೇರ ಪರಿಹಾರ ಶೇಕಡಾವಾರು ಹೋಲಿಕೆ')}
          />
        </>
      )}
    </div>
  );
}
