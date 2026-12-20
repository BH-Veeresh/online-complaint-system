import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  Star,
  UserCheck,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import StatusBadge from '../../components/StatusBadge';
import ComplaintTimeline from '../../components/ComplaintTimeline';
import AuthenticatedPhoto from '../../components/AuthenticatedPhoto';
import { ComplaintDetailSkeleton } from '../../components/SkeletonLoaders';
import apiClient, { getErrorMessage } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateTime } from '../../utils/formatters';

export default function CitizenComplaintDetailPage() {
  const { complaintCode } = useParams();
  const { tr, tCategory, tPanchayatName } = useLanguage();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [fbError, setFbError] = useState('');
  const [fbSuccess, setFbSuccess] = useState('');
  const [submittingFb, setSubmittingFb] = useState(false);

  const loadDetail = () => {
    setLoading(true);
    apiClient
      .get(`/citizen/complaints/${encodeURIComponent(complaintCode)}`)
      .then((res) => setComplaint(res.data))
      .catch((err) => setError(getErrorMessage(err, 'Unable to load complaint details.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDetail();
  }, [complaintCode]);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFbError('');
    setFbSuccess('');
    if (message.trim().length < 5) {
      setFbError('Please enter a feedback message (minimum 5 characters).');
      return;
    }

    setSubmittingFb(true);
    try {
      const res = await apiClient.post(
        `/citizen/complaints/${encodeURIComponent(complaintCode)}/feedback`,
        { rating, message: message.trim() }
      );
      setComplaint((prev) => ({ ...prev, feedback: res.data }));
      setFbSuccess('Thank you! Your feedback has been submitted.');
    } catch (err) {
      setFbError(getErrorMessage(err, 'Failed to submit feedback.'));
    } finally {
      setSubmittingFb(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/citizen/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {tr('Back to Citizen Dashboard', 'ನಾಗರಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ')}
        </Link>

        {loading ? (
          <ComplaintDetailSkeleton />
        ) : error ? (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : complaint && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="gov-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
                        {complaint.complaintCode}
                      </span>
                      {complaint.panchayatCode && (
                        <span className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">
                          {tPanchayatName(complaint.panchayatName)} ({complaint.panchayatCode})
                        </span>
                      )}
                    </div>
                    <h1 className="mt-2 text-xl font-bold text-slate-900">{complaint.title}</h1>
                    <p className="mt-1 text-sm text-slate-500">
                      {tr('Category:', 'ವಿಭಾಗ:')} {tCategory(complaint.categoryName)}
                    </p>
                  </div>
                  <StatusBadge status={complaint.status} />
                </div>

                <div className="mt-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {tr('Description', 'ವಿವರಣೆ')}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                    {complaint.description}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">{tr('Village & Location', 'ಗ್ರಾಮ ಮತ್ತು ಸ್ಥಳ')}</div>
                      <div className="font-medium text-slate-900">
                        {complaint.villageName} — {complaint.locationDetails}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Calendar className="h-4 w-4 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">{tr('Submission Date', 'ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ')}</div>
                      <div className="font-medium text-slate-900">
                        {formatDateTime(complaint.submittedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Building2 className="h-4 w-4 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">{tr('Assigned Department', 'ನಿಯೋಜಿತ ಇಲಾಖೆ')}</div>
                      <div className="font-medium text-slate-900">
                        {complaint.departmentName || tr('Pending Assignment', 'ನಿಯೋಜನೆ ಬಾಕಿ')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <UserCheck className="h-4 w-4 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">{tr('Responsible Official', 'ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿ')}</div>
                      <div className="font-medium text-slate-900">
                        {complaint.officialName
                          ? `${complaint.officialName} (${complaint.officialDesignation})`
                          : tr('Pending Allocation', 'ಅಧಿಕಾರಿ ನಿಯೋಜನೆ ಬಾಕಿ')}
                      </div>
                    </div>
                  </div>
                </div>

                {(complaint.adminRemarks || complaint.resolutionRemarks) && (
                  <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                    {complaint.adminRemarks && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {tr('Admin Remarks', 'ಅಧಿಕಾರಿ ಷರಾ')}
                        </div>
                        <p className="mt-1 text-sm text-slate-800">{complaint.adminRemarks}</p>
                      </div>
                    )}
                    {complaint.resolutionRemarks && (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5">
                        <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                          {tr('Resolution Details', 'ಪರಿಹಾರದ ವಿವರ')}{' '}
                          {complaint.resolvedAt ? `• ${formatDateTime(complaint.resolvedAt)}` : ''}
                        </div>
                        <p className="mt-1 text-sm text-emerald-950">{complaint.resolutionRemarks}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="gov-card p-6">
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  {tr('Supporting Photograph', 'ಪೋಷಕ ಫೋಟೋ')}
                </h2>
                <AuthenticatedPhoto filename={complaint.imagePath} />
              </div>

              {(complaint.status === 'RESOLVED' || complaint.resolvedImagePath) && (
                <div className="gov-card p-6 border-emerald-200/80">
                  <h2 className="text-base font-bold text-slate-900 mb-1">
                    {tr('Resolution Result Photograph', 'ಪರಿಹಾರದ ಫಲಿತಾಂಶ ಫೋಟೋ')}
                  </h2>
                  <p className="text-xs text-slate-500 mb-3">
                    {tr(
                      'After-work photograph posted by Gram Panchayat official upon resolution',
                      'ಪರಿಹಾರದ ನಂತರ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಅಧಿಕಾರಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋ'
                    )}
                  </p>
                  {complaint.resolvedImagePath ? (
                    <AuthenticatedPhoto
                      filename={complaint.resolvedImagePath}
                      alt="Official resolution result photograph"
                    />
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                      {tr(
                        'Resolution remarks have been recorded; no result photograph was attached.',
                        'ಪರಿಹಾರದ ಷರಾ ದಾಖಲಾಗಿದೆ; ಯಾವುದೇ ಫಲಿತಾಂಶ ಫೋಟೋ ಲಗತ್ತಿಸಲಾಗಿಲ್ಲ.'
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              {/* Timeline */}
              <div className="gov-card p-6">
                <h2 className="text-base font-bold text-slate-900 mb-4">
                  {tr('Status & Action Timeline', 'ಸ್ಥಿತಿಗತಿ ಮತ್ತು ಕ್ರಮದ ವೇಳಾಪಟ್ಟಿ')}
                </h2>
                <ComplaintTimeline history={complaint.statusHistory} />
              </div>

              {/* Citizen Feedback Section */}
              <div className="gov-card p-6">
                <h2 className="text-base font-bold text-slate-900">
                  {tr('Resolution Feedback', 'ಪರಿಹಾರ ಪ್ರತಿಕ್ರಿಯೆ')}
                </h2>
                {complaint.feedback ? (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-center gap-1 text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= complaint.feedback.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-xs font-semibold text-slate-700">
                        {complaint.feedback.rating} / 5
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-800">{complaint.feedback.message}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      Submitted on {formatDateTime(complaint.feedback.createdAt)}
                    </p>
                  </div>
                ) : complaint.status === 'RESOLVED' ? (
                  <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-4">
                    <p className="text-xs text-slate-600">
                      {tr(
                        'Your complaint has been marked as Resolved. Please rate the resolution quality.',
                        'ನಿಮ್ಮ ದೂರನ್ನು ಪರಿಹರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಹಾರದ ಗುಣಮಟ್ಟಕ್ಕೆ ರೇಟಿಂಗ್ ನೀಡಿ.'
                      )}
                    </p>

                    {fbError && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        {fbError}
                      </div>
                    )}
                    {fbSuccess && (
                      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        {fbSuccess}
                      </div>
                    )}

                    <div>
                      <label className="gov-label">{tr('Rating *', 'ರೇಟಿಂಗ್ *')}</label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="p-1 focus:outline-none"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              className={`h-7 w-7 transition ${
                                star <= rating
                                  ? 'fill-amber-400 text-amber-500 scale-105'
                                  : 'text-slate-300 hover:text-amber-300'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-sm font-medium text-slate-700">{rating} / 5</span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="fb-message" className="gov-label">{tr('Feedback Message *', 'ಪ್ರತಿಕ್ರಿಯೆ ಸಂದೇಶ *')}</label>
                      <textarea
                        id="fb-message"
                        rows={3}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={tr('Share your experience with the Panchayat resolution...', 'ಪಂಚಾಯಿತಿ ಪರಿಹಾರದ ಬಗ್ಗೆ ನಿಮ್ಮ ಅನುಭವವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ...')}
                        className="gov-input"
                      />
                    </div>

                    <button type="submit" disabled={submittingFb} className="btn-primary w-full">
                      {submittingFb ? tr('Submitting...', 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...') : tr('Submit Feedback', 'ಪ್ರತಿಕ್ರಿಯೆ ಸಲ್ಲಿಸಿ')}
                    </button>
                  </form>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    {tr(
                      'Feedback can be submitted once the Gram Panchayat marks this complaint as',
                      'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಈ ದೂರನ್ನು ಪರಿಹರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿದ ನಂತರ ಪ್ರತಿಕ್ರಿಯೆ ಸಲ್ಲಿಸಬಹುದು:'
                    )}{' '}
                    <span className="font-semibold text-slate-700">{tr('Resolved', 'ಪರಿಹರಿಸಲಾಗಿದೆ')}</span>.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
