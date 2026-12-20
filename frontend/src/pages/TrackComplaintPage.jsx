import { useState } from 'react';
import { Search, AlertCircle, Building2, Calendar, MapPin, UserCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import ComplaintTimeline from '../components/ComplaintTimeline';
import { TrackResultSkeleton } from '../components/SkeletonLoaders';
import apiClient, { getErrorMessage } from '../api/client';
import { formatDateTime } from '../utils/formatters';
import { useLanguage } from '../context/LanguageContext';

export default function TrackComplaintPage() {
  const { tr, tCategory, tPanchayatName } = useLanguage();
  const [complaintId, setComplaintId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!complaintId.trim()) {
      setError(
        tr(
          'Please enter a Complaint ID (for example, GP-2026-0001).',
          'ದಯವಿಟ್ಟು ದೂರು ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಉದಾ: GP-2026-0001).'
        )
      );
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.get('/public/complaints/track', {
        params: { complaintId: complaintId.trim() },
      });
      setResult(res.data);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          tr('Complaint not found. Verify the Complaint ID and try again.', 'ದೂರು ಕಂಡುಬಂದಿಲ್ಲ. ದೂರು ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.')
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            {tr('Public Grievance Tracker', 'ಸಾರ್ವಜನಿಕ ದೂರು ಪರಿಶೀಲನೆ')}
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
            {tr('Track Complaint Status', 'ದೂರಿನ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ')}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {tr(
              'Enter your unique Complaint ID to check real-time verification, assigned department, and resolution updates.',
              'ನಿಮ್ಮ ವಿಶಿಷ್ಟ ದೂರು ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ ಪರಿಶೀಲನೆ, ಇಲಾಖೆ ನಿಯೋಜನೆ ಮತ್ತು ಪರಿಹಾರದ ವಿವರಗಳನ್ನು ನೋಡಿ.'
            )}
          </p>
        </div>

        <form onSubmit={handleTrack} className="gov-card mt-8 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={complaintId}
                onChange={(e) => setComplaintId(e.target.value)}
                placeholder={tr('Enter Complaint ID (e.g., GP-2026-0001)', 'ದೂರು ಸಂಖ್ಯೆ ನಮೂದಿಸಿ (ಉದಾ., GP-2026-0001)')}
                className="gov-input pl-10"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary sm:px-6">
              {loading ? tr('Searching...', 'ಹುಡುಕಲಾಗುತ್ತಿದೆ...') : tr('Track Status', 'ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ')}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{tr('Sample IDs:', 'ಮಾದರಿ ಸಂಖ್ಯೆಗಳು:')}</span>
            {['GP-2026-0001', 'GP-2026-0002', 'GP-2026-0003', 'GP-2026-0004'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setComplaintId(code)}
                className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              >
                {code}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && <TrackResultSkeleton />}

        {result && (
          <div className="mt-8 space-y-6">
            <div className="gov-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
                      {result.complaintCode}
                    </span>
                    {result.panchayatCode && (
                      <span className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">
                        {tPanchayatName(result.panchayatName)} ({result.panchayatCode})
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{result.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {tr('Category:', 'ವಿಭಾಗ:')} {tCategory(result.categoryName)}
                  </p>
                </div>
                <StatusBadge status={result.status} />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500">{tr('Village', 'ಗ್ರಾಮ')}</div>
                    <div className="font-medium text-slate-900">{result.villageName}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="h-4 w-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500">{tr('Submitted On', 'ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ')}</div>
                    <div className="font-medium text-slate-900">{formatDateTime(result.submittedAt)}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2 className="h-4 w-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500">{tr('Assigned Department', 'ನಿಯೋಜಿತ ಇಲಾಖೆ')}</div>
                    <div className="font-medium text-slate-900">
                      {result.departmentName || tr('Pending Assignment', 'ನಿಯೋಜನೆ ಬಾಕಿ')}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <UserCheck className="h-4 w-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500">{tr('Responsible Official', 'ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿ')}</div>
                    <div className="font-medium text-slate-900">
                      {result.officialName || tr('Pending Allocation', 'ಅಧಿಕಾರಿ ನಿಯೋಜನೆ ಬಾಕಿ')}
                    </div>
                  </div>
                </div>
              </div>

              {(result.adminRemarks || result.resolutionRemarks) && (
                <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                  {result.adminRemarks && (
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {tr('Official Remarks', 'ಅಧಿಕಾರಿ ಷರಾ')}
                      </div>
                      <p className="mt-1 text-sm text-slate-800">{result.adminRemarks}</p>
                    </div>
                  )}
                  {result.resolutionRemarks && (
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3.5">
                      <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        {tr('Resolution Details', 'ಪರಿಹಾರದ ವಿವರ')} {result.resolvedAt ? `(${formatDateTime(result.resolvedAt)})` : ''}
                      </div>
                      <p className="mt-1 text-sm text-emerald-950">{result.resolutionRemarks}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="gov-card p-6">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                {tr('Complaint Progress Timeline', 'ದೂರು ಪ್ರಗತಿ ವಿವರ')}
              </h3>
              <ComplaintTimeline history={result.statusHistory} />
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
