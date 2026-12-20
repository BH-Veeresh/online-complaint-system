import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  ClipboardList,
  Clock,
  CheckCircle2,
  Eye,
  AlertCircle,
  Bell,
  CheckCheck,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import StatusBadge from '../../components/StatusBadge';
import { DashboardSkeleton } from '../../components/SkeletonLoaders';
import PanchayatRankingWidget from '../../components/PanchayatRankingWidget';
import apiClient, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate, formatDateTime } from '../../utils/formatters';
import karnatakaEmblem from '../../assets/karnataka-emblem.jpg';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const { t, tr, tCategory, tPanchayatName, tNotificationTitle, tNotificationMessage } = useLanguage();
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = () => {
    apiClient
      .get('/citizen/notifications')
      .then((res) => {
        setNotifications(res.data?.notifications || []);
        setUnreadCount(res.data?.unreadCount || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient.get('/citizen/dashboard'),
      apiClient.get('/citizen/complaints'),
      apiClient.get('/citizen/notifications').catch(() => ({ data: { unreadCount: 0, notifications: [] } })),
    ])
      .then(([statsRes, listRes, notifRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setComplaints(listRes.data);
        setNotifications(notifRes.data?.notifications || []);
        setUnreadCount(notifRes.data?.unreadCount || 0);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load citizen dashboard.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await apiClient.put('/citizen/notifications/read-all');
      loadNotifications();
    } catch {
      // Ignore silent failure
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await apiClient.put(`/citizen/notifications/${id}/read`);
      loadNotifications();
    } catch {
      // Ignore silent failure
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <div className="gov-card p-6 sm:p-7 bg-white border border-amber-200 border-t-4 border-t-amber-500">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <img
                src={karnatakaEmblem}
                alt={tr('Government of Karnataka Emblem', 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಲಾಂಛನ')}
                className="h-16 w-16 sm:h-20 sm:w-20 rounded-full object-cover bg-white border border-amber-200 shadow-sm shrink-0"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  {t('citizenDashTitle')}
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
                  {t('welcome')}, {user?.fullName}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {tr('Gram Panchayat:', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ:')}{' '}
                  <span className="font-semibold text-slate-900">
                    {user?.panchayatName
                      ? `${tPanchayatName(user.panchayatName)} (${user.panchayatCode})`
                      : user?.villageName || tr('Registered Resident', 'ನೋಂದಾಯಿತ ನಿವಾಸಿ')}
                  </span>{' '}
                  • {tr('Village:', 'ಗ್ರಾಮ:')} <span className="font-semibold text-slate-900">{user?.villageName || '—'}</span>
                </p>
              </div>
            </div>
            <Link
              to="/citizen/submit"
              className="btn-primary px-5 py-3 shadow-sm shrink-0"
            >
              <PlusCircle className="h-4 w-4" />
              {tr('Submit New Complaint', 'ಹೊಸ ದೂರು ಸಲ್ಲಿಸಿ')}
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="mt-6">
            <DashboardSkeleton statCards={3} />
          </div>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="gov-card p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{t('totalSubmitted')}</p>
                  <p className="mt-1.5 text-3xl font-bold text-slate-900">
                    {stats?.totalComplaints ?? 0}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <ClipboardList className="h-6 w-6" />
                </div>
              </div>

              <div className="gov-card p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{t('pendingComplaints')}</p>
                  <p className="mt-1.5 text-3xl font-bold text-amber-600">
                    {stats?.pendingComplaints ?? 0}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock className="h-6 w-6" />
                </div>
              </div>

              <div className="gov-card p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{t('resolvedComplaints')}</p>
                  <p className="mt-1.5 text-3xl font-bold text-emerald-600">
                    {stats?.resolvedComplaints ?? 0}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Official Notifications Box */}
            {notifications.length > 0 && (
              <div className="mt-6 gov-card overflow-hidden border-blue-200">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 bg-blue-50/70 px-6 py-3.5">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-blue-700" />
                    <h2 className="text-sm font-bold text-blue-950">
                      {t('notificationsTitle')}
                    </h2>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-blue-700 px-2 py-0.5 text-[11px] font-bold text-white">
                        {unreadCount} {tr('New', 'ಹೊಸದು')}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      {t('markAllRead')}
                    </button>
                  )}
                </div>
                <div className="divide-y divide-slate-100">
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-3.5 ${
                        !n.read ? 'bg-blue-50/40' : 'bg-white'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          {!n.read && <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />}
                          <span className="text-xs font-bold text-slate-900">{tNotificationTitle(n)}</span>
                          <span className="text-[11px] text-slate-400">
                            {formatDateTime(n.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700">{tNotificationMessage(n)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(n.id)}
                            className="btn-secondary !py-1 !px-2.5 !text-xs"
                          >
                            {tr('Mark Read', 'ಓದಿದಂತೆ ಗುರುತಿಸಿ')}
                          </button>
                        )}
                        <Link
                          to={`/citizen/complaints/${n.complaintCode}`}
                          onClick={() => !n.read && handleMarkRead(n.id)}
                          className="btn-primary !py-1 !px-3 !text-xs"
                        >
                          {tr('View', 'ನೋಡಿ')}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Complaint History */}
            <div className="mt-8 gov-card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{t('recentHistory')}</h2>
                  <p className="text-xs text-slate-500">
                    {tr(
                      'Click View Details to track timeline, official remarks, or submit feedback',
                      'ವೇಳಾಪಟ್ಟಿ, ಅಧಿಕಾರಿ ಷರಾ ನೋಡಲು ಅಥವಾ ಪ್ರತಿಕ್ರಿಯೆ ಸಲ್ಲಿಸಲು ವಿವರ ನೋಡಿ ಕ್ಲಿಕ್ ಮಾಡಿ'
                    )}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {tr('Showing', 'ತೋರಿಸುತ್ತಿದೆ:')} {complaints.length} {tr('record(s)', 'ದಾಖಲೆ(ಗಳು)')}
                </span>
              </div>

              {complaints.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm text-slate-600">
                    {tr('You have not submitted any complaints yet.', 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳನ್ನು ಸಲ್ಲಿಸಿಲ್ಲ.')}
                  </p>
                  <Link to="/citizen/submit" className="btn-primary mt-4">
                    <PlusCircle className="h-4 w-4" />
                    {tr('Submit Your First Complaint', 'ನಿಮ್ಮ ಮೊದಲ ದೂರನ್ನು ಸಲ್ಲಿಸಿ')}
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3.5">{tr('Complaint ID', 'ದೂರು ಸಂಖ್ಯೆ')}</th>
                        <th className="px-6 py-3.5">{tr('Gram Panchayat Office', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ')}</th>
                        <th className="px-6 py-3.5">{tr('Title & Category', 'ಶೀರ್ಷಿಕೆ ಮತ್ತು ವಿಭಾಗ')}</th>
                        <th className="px-6 py-3.5">{tr('Village', 'ಗ್ರಾಮ')}</th>
                        <th className="px-6 py-3.5">{tr('Assigned Dept', 'ನಿಯೋಜಿತ ಇಲಾಖೆ')}</th>
                        <th className="px-6 py-3.5">{tr('Submitted Date', 'ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ')}</th>
                        <th className="px-6 py-3.5">{tr('Status', 'ಸ್ಥಿತಿ')}</th>
                        <th className="px-6 py-3.5 text-right">{tr('Action', 'ಕ್ರಮ')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {complaints.map((c) => (
                        <tr key={c.complaintCode} className="hover:bg-slate-50/80 transition">
                          <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-blue-700">
                            {c.complaintCode}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <div className="text-xs font-semibold text-slate-800">{tPanchayatName(c.panchayatName)}</div>
                            <div className="font-mono text-[11px] text-slate-500">{c.panchayatCode}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-medium text-slate-900 max-w-xs truncate">{c.title}</div>
                            <div className="text-xs text-slate-500">{tCategory(c.categoryName)}</div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-slate-600">{c.villageName}</td>
                          <td className="px-6 py-4 text-slate-600">
                            {c.departmentName || <span className="text-slate-400">{tr('Pending', 'ಬಾಕಿ')}</span>}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                            {formatDate(c.submittedAt)}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <StatusBadge status={c.status} />
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-right">
                            <Link
                              to={`/citizen/complaints/${c.complaintCode}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 transition"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              {tr('View Details', 'ವಿವರ ನೋಡಿ')}
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Gram Panchayat Office Performance Ranking */}
            <div className="mt-8">
              <PanchayatRankingWidget
                limit={5}
                highlightPanchayatId={user?.panchayatId}
                title={tr('Gram Panchayat Performance Leaderboard', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಾರ್ಯಕ್ಷಮತೆ ಪಟ್ಟಿ')}
                subtitle={tr(
                  'Compare how your Gram Panchayat and nearby offices are resolving citizen complaints',
                  'ನಿಮ್ಮ ಮತ್ತು ಹತ್ತಿರದ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳು ದೂರುಗಳನ್ನು ಹೇಗೆ ಪರಿಹರಿಸುತ್ತಿವೆ ಎಂಬುದನ್ನು ಹೋಲಿಸಿ ನೋಡಿ'
                )}
              />
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
