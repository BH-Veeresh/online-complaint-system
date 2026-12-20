import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Camera, RotateCcw, AlertCircle, Landmark } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import { TableRowsSkeleton } from '../../components/SkeletonLoaders';
import apiClient, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/formatters';

const STATUS_KEYS = ['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];

export default function AdminComplaintsPage() {
  const { user } = useAuth();
  const { tr, tCategory, tStatus, tPanchayatName } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [villages, setVillages] = useState([]);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [village, setVillage] = useState('');
  const [status, setStatus] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchComplaints = (filters = {}) => {
    setLoading(true);
    setError('');
    const params = {};
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.village) params.village = filters.village;
    if (filters.status) params.status = filters.status;

    apiClient
      .get('/admin/complaints', { params })
      .then((res) => setComplaints(res.data))
      .catch((err) => setError(getErrorMessage(err, tr('Failed to fetch complaints.', 'ದೂರುಗಳನ್ನು ಪಡೆಯಲು ವಿಫಲವಾಗಿದೆ.'))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    Promise.all([
      apiClient.get('/public/categories'),
      apiClient.get('/admin/villages'),
    ])
      .then(([catRes, vilRes]) => {
        setCategories(catRes.data);
        setVillages(vilRes.data);
      })
      .catch(() => {});

    fetchComplaints({});
  }, []);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    fetchComplaints({ search, categoryId, village, status });
  };

  const handleReset = () => {
    setSearch('');
    setCategoryId('');
    setVillage('');
    setStatus('');
    fetchComplaints({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {tr('Submitted Complaints', 'ಸಲ್ಲಿಕೆಯಾದ ದೂರುಗಳು')}
          </h1>
          <p className="text-sm text-slate-500">
            {tr('Showing complaints registered only under', 'ಈ ಕಚೇರಿಯಲ್ಲಿ ಮಾತ್ರ ನೋಂದಾಯಿಸಲಾದ ದೂರುಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ:')}{' '}
            <span className="font-semibold text-slate-700">
              {tPanchayatName(user?.panchayatName)} ({user?.panchayatCode})
            </span>
          </p>
        </div>
        {user?.panchayatCode && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-900">
            <Landmark className="h-4 w-4 text-blue-700" />
            {tr('Office Scope:', 'ಕಚೇರಿ ವ್ಯಾಪ್ತಿ:')} {tPanchayatName(user.panchayatName)} ({user.panchayatCode})
          </div>
        )}
      </div>

      {/* Search & Filter Bar */}
      <form onSubmit={handleApplyFilters} className="gov-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr('Search Complaint ID (e.g., GP-2026-0001) or title', 'ದೂರು ಸಂಖ್ಯೆ (ಉದಾ., GP-2026-0001) ಅಥವಾ ಶೀರ್ಷಿಕೆ ಹುಡುಕಿ')}
              className="gov-input pl-10"
            />
          </div>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="gov-input"
            aria-label={tr('Filter by category', 'ವರ್ಗದ ಮೂಲಕ ಫಿಲ್ಟರ್ ಮಾಡಿ')}
          >
            <option value="">{tr('All Categories', 'ಎಲ್ಲಾ ವರ್ಗಗಳು')}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {tCategory(c.name)}
              </option>
            ))}
          </select>

          <select
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            className="gov-input"
            aria-label={tr('Filter by village', 'ಗ್ರಾಮದ ಮೂಲಕ ಫಿಲ್ಟರ್ ಮಾಡಿ')}
          >
            <option value="">{tr('All Villages', 'ಎಲ್ಲಾ ಗ್ರಾಮಗಳು')}</option>
            {villages.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="gov-input"
            aria-label={tr('Filter by status', 'ಸ್ಥಿತಿಯ ಮೂಲಕ ಫಿಲ್ಟರ್ ಮಾಡಿ')}
          >
            <option value="">{tr('All Statuses', 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು')}</option>
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {tStatus(key, key)}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2.5">
          <button type="button" onClick={handleReset} className="btn-secondary !py-2">
            <RotateCcw className="h-3.5 w-3.5" />
            {tr('Reset', 'ಮರುಹೊಂದಿಸಿ')}
          </button>
          <button type="submit" className="btn-primary !py-2">
            <Filter className="h-3.5 w-3.5" />
            {tr('Apply Filters', 'ಫಿಲ್ಟರ್ ಅನ್ವಯಿಸಿ')}
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="gov-card overflow-hidden">
        {loading ? (
          <TableRowsSkeleton rows={5} columns={8} />
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            {tr('No complaints match the selected search or filter criteria.', 'ಆಯ್ಕೆಮಾಡಿದ ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್ ಮಾನದಂಡಗಳಿಗೆ ಯಾವುದೇ ದೂರುಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">{tr('Complaint ID', 'ದೂರು ಸಂಖ್ಯೆ')}</th>
                  <th className="px-5 py-3.5">{tr('Gram Panchayat', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ')}</th>
                  <th className="px-5 py-3.5">{tr('Issue & Category', 'ಸಮಸ್ಯೆ ಮತ್ತು ವರ್ಗ')}</th>
                  <th className="px-5 py-3.5">{tr('Citizen', 'ನಾಗರಿಕರು')}</th>
                  <th className="px-5 py-3.5">{tr('Village / Location', 'ಗ್ರಾಮ / ಸ್ಥಳ')}</th>
                  <th className="px-5 py-3.5">{tr('Dept / Official', 'ಇಲಾಖೆ / ಅಧಿಕಾರಿ')}</th>
                  <th className="px-5 py-3.5">{tr('Photo', 'ಫೋಟೋ')}</th>
                  <th className="px-5 py-3.5">{tr('Date', 'ದಿನಾಂಕ')}</th>
                  <th className="px-5 py-3.5">{tr('Status', 'ಸ್ಥಿತಿ')}</th>
                  <th className="px-5 py-3.5 text-right">{tr('Action', 'ಕ್ರಮ')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {complaints.map((c) => (
                  <tr key={c.complaintCode} className="hover:bg-slate-50 transition">
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-blue-700">
                      {c.complaintCode}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="text-xs font-semibold text-slate-800">{tPanchayatName(c.panchayatName)}</div>
                      <div className="font-mono text-[11px] text-slate-500">{c.panchayatCode}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-900 max-w-xs truncate">{c.title}</div>
                      <div className="text-xs text-slate-500">{tCategory(c.categoryName)}</div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="text-slate-900 font-medium">{c.citizenName}</div>
                      <div className="text-xs text-slate-500">{c.citizenMobile}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-slate-900">{c.villageName}</div>
                      <div className="text-xs text-slate-500 max-w-[180px] truncate">
                        {c.locationDetails}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-slate-800 text-xs font-medium">
                        {c.departmentName || <span className="text-slate-400">{tr('Unassigned', 'ನಿಯೋಜಿಸಿಲ್ಲ')}</span>}
                      </div>
                      {c.officialName && (
                        <div className="text-xs text-slate-500">{c.officialName}</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      {c.hasImage ? (
                        <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                          <Camera className="h-3.5 w-3.5" />
                          {tr('Attached', 'ಲಗತ್ತಿಸಲಾಗಿದೆ')}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">{tr('None', 'ಇಲ್ಲ')}</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
                      {formatDate(c.submittedAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <Link
                        to={`/admin/complaints/${c.complaintCode}`}
                        className="btn-primary !px-3 !py-1.5 !text-xs"
                      >
                        {tr('Review & Manage', 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
