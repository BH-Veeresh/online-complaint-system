import { useEffect, useState } from 'react';
import { BarChart3, Download, Printer, Star, AlertCircle } from 'lucide-react';
import { ReportsSkeleton } from '../../components/SkeletonLoaders';
import apiClient, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/formatters';

export default function AdminReportsPage() {
  const { user } = useAuth();
  const { tr, tCategory, tStatus, tPanchayatName } = useLanguage();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/admin/reports')
      .then((res) => setReport(res.data))
      .catch((err) => setError(getErrorMessage(err, tr('Failed to generate complaint report.', 'ದೂರು ವರದಿಯನ್ನು ರಚಿಸಲು ವಿಫಲವಾಗಿದೆ.'))))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCsv = () => {
    if (!report) return;
    const lines = [
      ['Section', 'Label', 'Count'],
      ['Summary', 'Total Complaints', report.summary.totalComplaints],
      ['Summary', 'New Complaints', report.summary.newComplaints],
      ['Summary', 'Pending Complaints', report.summary.pendingComplaints],
      ['Summary', 'In Progress Complaints', report.summary.inProgressComplaints],
      ['Summary', 'Resolved Complaints', report.summary.resolvedComplaints],
      ['Summary', 'Rejected Complaints', report.summary.rejectedComplaints],
      ...report.categoryBreakdown.map((item) => ['Category', item.label, item.count]),
      ...report.villageBreakdown.map((item) => ['Village', item.label, item.count]),
      ...report.statusBreakdown.map((item) => ['Status', item.label, item.count]),
      ...(report.panchayatRankings || []).map((gp) => [
        `GP Rank #${gp.rank} (${gp.officeCode})`,
        gp.name,
        `${gp.resolvedComplaints}/${gp.totalComplaints} (${gp.resolutionPercentage}%)`,
      ]),
    ];

    const csv = lines
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gram-panchayat-complaint-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <ReportsSkeleton />;
  }

  if (error || !report) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <span>{error || tr('Unable to load report.', 'ವರದಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')}</span>
      </div>
    );
  }

  const total = Math.max(report.summary.totalComplaints, 1);
  const resolutionRate = report.summary.totalComplaints
    ? Math.round((report.summary.resolvedComplaints / report.summary.totalComplaints) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-blue-700" />
            {tr('Complaint Reports & Statistics', 'ದೂರು ವರದಿಗಳು ಮತ್ತು ಅಂಕಿಅಂಶಗಳು')}
          </h1>
          <p className="text-sm text-slate-500">
            {tr('Office report for', 'ಕಚೇರಿ ವರದಿ:')}{' '}
            <span className="font-semibold text-slate-700">
              {tPanchayatName(user?.panchayatName)} ({user?.panchayatCode})
            </span>{' '}
            {tr('plus inter-office performance rankings', 'ಮತ್ತು ಅಂತರ-ಕಚೇರಿ ಕಾರ್ಯಕ್ಷಮತೆ ಶ್ರೇಯಾಂಕಗಳು')}
          </p>
        </div>
        <div className="flex items-center gap-2.5 no-print">
          <button type="button" onClick={handleExportCsv} className="btn-secondary">
            <Download className="h-4 w-4" />
            {tr('Export CSV', 'CSV ರಫ್ತು ಮಾಡಿ')}
          </button>
          <button type="button" onClick={() => window.print()} className="btn-primary">
            <Printer className="h-4 w-4" />
            {tr('Print Report', 'ವರದಿಯನ್ನು ಮುದ್ರಿಸಿ')}
          </button>
        </div>
      </div>

      {/* Pending vs Resolved Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="gov-card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            {tr('Total Complaints', 'ಒಟ್ಟು ದೂರುಗಳು')}
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{report.summary.totalComplaints}</div>
        </div>
        <div className="gov-card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            {tr('Pending (Active Queue)', 'ಬಾಕಿ ಇರುವ ದೂರುಗಳು')}
          </div>
          <div className="mt-2 text-3xl font-bold text-amber-600">{report.summary.pendingComplaints}</div>
        </div>
        <div className="gov-card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            {tr('Resolved Complaints', 'ಪರಿಹರಿಸಲಾದ ದೂರುಗಳು')}
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-600">
            {report.summary.resolvedComplaints}
            <span className="ml-2 text-sm font-medium text-slate-500">({resolutionRate}%)</span>
          </div>
        </div>
        <div className="gov-card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">
            {tr('Citizen Satisfaction', 'ನಾಗರಿಕರ ತೃಪ್ತಿ')}
          </div>
          <div className="mt-2 flex items-center gap-2 text-3xl font-bold text-blue-700">
            {report.averageRating}
            <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
            <span className="text-xs font-medium text-slate-500">
              ({report.totalFeedbackCount}{' '}
              {tr(
                report.totalFeedbackCount === 1 ? 'review' : 'reviews',
                'ಪ್ರತಿಕ್ರಿಯೆಗಳು'
              )}
              )
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Category-wise Complaints */}
        <div className="gov-card p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            {tr('Category-wise Complaints', 'ವರ್ಗವಾರು ದೂರುಗಳು')}
          </h2>
          {report.categoryBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500">
              {tr('No category records available.', 'ಯಾವುದೇ ವರ್ಗದ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ.')}
            </p>
          ) : (
            <div className="space-y-4">
              {report.categoryBreakdown.map((item) => {
                const pct = Math.round((item.count / total) * 100);
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium text-slate-800">{tCategory(item.label)}</span>
                      <span className="font-semibold text-slate-700">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-700"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Status & Village Breakdown */}
        <div className="space-y-6">
          <div className="gov-card p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              {tr('Status-wise Distribution', 'ಸ್ಥಿತಿವಾರು ವಿತರಣೆ')}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {report.statusBreakdown.map((st) => {
                const statusKey = (st.label || '').toUpperCase().replace(/[\s-]+/g, '_');
                return (
                  <div key={st.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-xs text-slate-500">{tStatus(statusKey, st.label)}</div>
                    <div className="mt-1 text-xl font-bold text-slate-900">{st.count}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="gov-card p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              {tr('Village-wise Complaints', 'ಗ್ರಾಮವಾರು ದೂರುಗಳು')}
            </h2>
            {report.villageBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500">
                {tr('No village records available.', 'ಯಾವುದೇ ಗ್ರಾಮದ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ.')}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">{tr('Village', 'ಗ್ರಾಮ')}</th>
                      <th className="px-4 py-2.5 text-right">{tr('Complaints', 'ದೂರುಗಳು')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {report.villageBreakdown.map((v) => (
                      <tr key={v.label}>
                        <td className="px-4 py-2.5 font-medium text-slate-800">{v.label}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-blue-700">{v.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gram Panchayat Office Performance Rankings */}
      {report.panchayatRankings && report.panchayatRankings.length > 0 && (
        <div className="gov-card p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            {tr('Gram Panchayat Office Performance Ranking (Solved %)', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಕಾರ್ಯಕ್ಷಮತೆ ಶ್ರೇಯಾಂಕ (ಪರಿಹಾರ %)')}
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">{tr('Rank', 'ಶ್ರೇಣಿ')}</th>
                  <th className="px-4 py-2.5">{tr('Office ID', 'ಕಚೇರಿ ಸಂಖ್ಯೆ')}</th>
                  <th className="px-4 py-2.5">{tr('Gram Panchayat', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ')}</th>
                  <th className="px-4 py-2.5 text-center">{tr('Given', 'ಸಲ್ಲಿಕೆ')}</th>
                  <th className="px-4 py-2.5 text-center">{tr('Solved', 'ಪರಿಹಾರ')}</th>
                  <th className="px-4 py-2.5 text-right">{tr('Resolution %', 'ಪರಿಹಾರ %')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {report.panchayatRankings.map((gp) => (
                  <tr key={gp.id}>
                    <td className="px-4 py-2.5 font-bold text-slate-900">#{gp.rank}</td>
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-blue-700">{gp.officeCode}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-800">{tPanchayatName(gp.name)}</td>
                    <td className="px-4 py-2.5 text-center">{gp.totalComplaints}</td>
                    <td className="px-4 py-2.5 text-center text-emerald-700 font-semibold">{gp.resolvedComplaints}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-blue-700">{gp.resolutionPercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Citizen Feedback */}
      <div className="gov-card p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          {tr('Recent Citizen Feedback', 'ಇತ್ತೀಚಿನ ನಾಗರಿಕರ ಪ್ರತಿಕ್ರಿಯೆ')}
        </h2>
        {report.recentFeedback.length === 0 ? (
          <p className="text-sm text-slate-500">
            {tr('No citizen feedback submitted yet.', 'ಇನ್ನೂ ಯಾವುದೇ ನಾಗರಿಕರ ಪ್ರತಿಕ್ರಿಯೆ ಸಲ್ಲಿಸಲಾಗಿಲ್ಲ.')}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {report.recentFeedback.map((fb) => (
              <div key={fb.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-700">{fb.complaintCode}</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= fb.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-800">{fb.message}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {fb.citizenName} • {formatDate(fb.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
