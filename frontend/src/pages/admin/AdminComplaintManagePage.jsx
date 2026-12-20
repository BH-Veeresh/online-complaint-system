import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Building2,
  UserCheck,
  Wrench,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  Star,
  Pencil,
  Lock,
  Camera,
  Upload,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import ComplaintTimeline from '../../components/ComplaintTimeline';
import AuthenticatedPhoto from '../../components/AuthenticatedPhoto';
import { ComplaintDetailSkeleton } from '../../components/SkeletonLoaders';
import apiClient, { getErrorMessage } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateTime } from '../../utils/formatters';

const ACTION_TAKEN_STATUSES = new Set(['IN_PROGRESS', 'RESOLVED', 'REJECTED']);

export default function AdminComplaintManagePage() {
  const { complaintCode } = useParams();
  const { t, tr, tCategory, tStatus, tPanchayatName } = useLanguage();

  const [complaint, setComplaint] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [officials, setOfficials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit mode toggles for each workflow card
  const [editingVerify, setEditingVerify] = useState(false);
  const [editingAssign, setEditingAssign] = useState(false);
  const [editingAction, setEditingAction] = useState(false);

  // Step 1: Verify / Reject
  const [verifyRemarks, setVerifyRemarks] = useState('');

  // Step 2: Assign Department & Official
  const [departmentId, setDepartmentId] = useState('');
  const [officialId, setOfficialId] = useState('');
  const [assignRemarks, setAssignRemarks] = useState('');

  // Step 3: Update Status / Action / Resolve + Result Photo
  const [targetStatus, setTargetStatus] = useState('IN_PROGRESS');
  const [actionRemarks, setActionRemarks] = useState('');
  const [resolvedPhoto, setResolvedPhoto] = useState(null);
  const [resolvedPhotoPreview, setResolvedPhotoPreview] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const syncFormState = (c) => {
    setDepartmentId(c.departmentId ? String(c.departmentId) : '');
    setOfficialId(c.officialId ? String(c.officialId) : '');
    if (c.status === 'SUBMITTED' || c.status === 'VERIFIED' || c.status === 'ASSIGNED') {
      setTargetStatus('IN_PROGRESS');
    } else {
      setTargetStatus(c.status);
    }
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([
      apiClient.get(`/admin/complaints/${encodeURIComponent(complaintCode)}`),
      apiClient.get('/admin/departments'),
      apiClient.get('/admin/officials'),
    ])
      .then(([compRes, deptRes, offRes]) => {
        const c = compRes.data;
        setComplaint(c);
        setDepartments(deptRes.data);
        setOfficials(offRes.data);
        syncFormState(c);
        setEditingVerify(false);
        setEditingAssign(false);
        setEditingAction(false);
      })
      .catch((err) => setError(getErrorMessage(err, tr('Failed to load complaint record.', 'ದೂರು ದಾಖಲೆಯನ್ನು ಲೋಡ್ ಮಾಡಲು ವಿಫಲವಾಗಿದೆ.'))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [complaintCode]);

  const filteredOfficials = departmentId
    ? officials.filter((o) => String(o.department?.id) === String(departmentId))
    : officials;

  const handleVerify = async (accepted) => {
    setActionMsg('');
    setActionErr('');
    if (!accepted && !verifyRemarks.trim()) {
      setActionErr(tr('Please provide remarks explaining why the complaint is rejected.', 'ದೂರನ್ನು ಏಕೆ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ ಎಂಬುದನ್ನು ವಿವರಿಸುವ ಟಿಪ್ಪಣಿಯನ್ನು ನೀಡಿ.'));
      return;
    }

    setSaving(true);
    try {
      const res = await apiClient.put(`/admin/complaints/${encodeURIComponent(complaintCode)}/verify`, {
        accepted,
        remarks: verifyRemarks.trim(),
      });
      setComplaint(res.data);
      syncFormState(res.data);
      setVerifyRemarks('');
      setEditingVerify(false);
      setActionMsg(
        accepted
          ? tr('Complaint verified and accepted.', 'ದೂರನ್ನು ಪರಿಶೀಲಿಸಿ ಅಂಗೀಕರಿಸಲಾಗಿದೆ.')
          : tr('Complaint marked as Rejected.', 'ದೂರನ್ನು ತಿರಸ್ಕರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ.')
      );
    } catch (err) {
      setActionErr(getErrorMessage(err, tr('Failed to verify complaint.', 'ದೂರನ್ನು ಪರಿಶೀಲಿಸಲು ವಿಫಲವಾಗಿದೆ.')));
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setActionMsg('');
    setActionErr('');
    if (!departmentId && !officialId) {
      setActionErr(tr('Select a concerned department or responsible official.', 'ಸಂಬಂಧಿತ ಇಲಾಖೆ ಅಥವಾ ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.'));
      return;
    }

    setSaving(true);
    try {
      const res = await apiClient.put(`/admin/complaints/${encodeURIComponent(complaintCode)}/assign`, {
        departmentId: departmentId ? Number(departmentId) : null,
        officialId: officialId ? Number(officialId) : null,
        remarks: assignRemarks.trim() || null,
      });
      setComplaint(res.data);
      syncFormState(res.data);
      setAssignRemarks('');
      setEditingAssign(false);
      setActionMsg(tr('Department and responsible official assigned successfully.', 'ಇಲಾಖೆ ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನಿಯೋಜಿಸಲಾಗಿದೆ.'));
    } catch (err) {
      setActionErr(getErrorMessage(err, tr('Failed to assign department or official.', 'ಇಲಾಖೆ ಅಥವಾ ಅಧಿಕಾರಿಯನ್ನು ನಿಯೋಜಿಸಲು ವಿಫಲವಾಗಿದೆ.')));
    } finally {
      setSaving(false);
    }
  };

  const clearResolvedPhotoSelection = () => {
    if (resolvedPhotoPreview) {
      URL.revokeObjectURL(resolvedPhotoPreview);
    }
    setResolvedPhoto(null);
    setResolvedPhotoPreview('');
  };

  const handleResolvedPhotoSelect = (e) => {
    const file = e.target.files?.[0];
    setActionErr('');
    if (!file) {
      clearResolvedPhotoSelection();
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setActionErr(tr('Result photograph must be a JPG, JPEG, PNG, or WEBP image.', 'ಫಲಿತಾಂಶ ಫೋಟೋ JPG, JPEG, PNG ಅಥವಾ WEBP ಚಿತ್ರವಾಗಿರಬೇಕು.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setActionErr(tr('Result photograph must not exceed 5 MB.', 'ಫಲಿತಾಂಶ ಫೋಟೋ 5 MB ಗಿಂತ ಹೆಚ್ಚಿರಬಾರದು.'));
      return;
    }
    if (resolvedPhotoPreview) {
      URL.revokeObjectURL(resolvedPhotoPreview);
    }
    setResolvedPhoto(file);
    setResolvedPhotoPreview(URL.createObjectURL(file));
  };

  const uploadResolvedPhotoFile = async (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    return apiClient.post(
      `/admin/complaints/${encodeURIComponent(complaintCode)}/resolved-photo`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  };

  const handlePostResolvedPhoto = async (e) => {
    e.preventDefault();
    setActionMsg('');
    setActionErr('');
    if (!resolvedPhoto) {
      setActionErr(tr('Please select a result photograph first.', 'ದಯವಿಟ್ಟು ಮೊದಲು ಫಲಿತಾಂಶ ಫೋಟೋವನ್ನು ಆಯ್ಕೆಮಾಡಿ.'));
      return;
    }
    setUploadingPhoto(true);
    try {
      const res = await uploadResolvedPhotoFile(resolvedPhoto);
      setComplaint(res.data);
      clearResolvedPhotoSelection();
      setActionMsg(tr('Result / resolved photograph posted successfully.', 'ಫಲಿತಾಂಶ / ಪರಿಹಾರದ ಫೋಟೋವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಪೋಸ್ಟ್ ಮಾಡಲಾಗಿದೆ.'));
    } catch (err) {
      setActionErr(getErrorMessage(err, tr('Failed to post result photograph.', 'ಫಲಿತಾಂಶ ಫೋಟೋ ಪೋಸ್ಟ್ ಮಾಡಲು ವಿಫಲವಾಗಿದೆ.')));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setActionMsg('');
    setActionErr('');
    if (targetStatus === 'RESOLVED' && !actionRemarks.trim()) {
      setActionErr(tr('Please enter resolution remarks before marking the complaint as Resolved.', 'ದೂರನ್ನು ಪರಿಹಾರವಾಗಿದೆ ಎಂದು ಗುರುತಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಪರಿಹಾರ ಟಿಪ್ಪಣಿಯನ್ನು ನಮೂದಿಸಿ.'));
      return;
    }
    if (targetStatus === 'RESOLVED' && !resolvedPhoto && !complaint.resolvedImagePath) {
      setActionErr(tr('Please upload a result / resolved photograph before marking the complaint as Resolved.', 'ದೂರನ್ನು ಪರಿಹಾರವಾಗಿದೆ ಎಂದು ಗುರುತಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಫಲಿತಾಂಶ / ಪರಿಹಾರದ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'));
      return;
    }
    if (targetStatus === 'REJECTED' && !actionRemarks.trim()) {
      setActionErr(tr('Please enter remarks explaining the rejection.', 'ತಿರಸ್ಕಾರಕ್ಕೆ ಕಾರಣವನ್ನು ವಿವರಿಸುವ ಟಿಪ್ಪಣಿಯನ್ನು ನಮೂದಿಸಿ.'));
      return;
    }

    setSaving(true);
    try {
      let res;
      if (targetStatus === 'RESOLVED' && resolvedPhoto) {
        const formData = new FormData();
        formData.append('resolutionRemarks', actionRemarks.trim());
        formData.append('photo', resolvedPhoto);
        res = await apiClient.post(
          `/admin/complaints/${encodeURIComponent(complaintCode)}/resolve`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        clearResolvedPhotoSelection();
      } else {
        const payload = {
          status: targetStatus,
          remarks: actionRemarks.trim() || null,
          resolutionRemarks: targetStatus === 'RESOLVED' ? actionRemarks.trim() : null,
        };
        res = await apiClient.put(
          `/admin/complaints/${encodeURIComponent(complaintCode)}/status`,
          payload
        );
      }
      setComplaint(res.data);
      syncFormState(res.data);
      setActionRemarks('');
      setEditingAction(false);
      setActionMsg(
        targetStatus === 'RESOLVED'
          ? tr('Complaint marked as Resolved with result photograph.', 'ಫಲಿತಾಂಶ ಫೋಟೋದೊಂದಿಗೆ ದೂರನ್ನು ಪರಿಹಾರವಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ.')
          : tr(
              `Complaint status updated to ${res.data.statusLabel}.`,
              `ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ${tStatus(res.data.status, res.data.statusLabel)} ಗೆ ನವೀಕರಿಸಲಾಗಿದೆ.`
            )
      );
    } catch (err) {
      setActionErr(getErrorMessage(err, tr('Failed to update complaint status.', 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ವಿಫಲವಾಗಿದೆ.')));
    } finally {
      setSaving(false);
    }
  };

  const openEditAssign = () => {
    setDepartmentId(complaint.departmentId ? String(complaint.departmentId) : '');
    setOfficialId(complaint.officialId ? String(complaint.officialId) : '');
    setAssignRemarks('');
    setEditingAssign(true);
  };

  const openEditAction = () => {
    setTargetStatus(complaint.status);
    setActionRemarks(
      complaint.status === 'RESOLVED'
        ? complaint.resolutionRemarks || ''
        : complaint.adminRemarks || ''
    );
    setEditingAction(true);
  };

  if (loading) {
    return <ComplaintDetailSkeleton />;
  }

  if (error || !complaint) {
    return (
      <div className="space-y-4">
        <Link to="/admin/complaints" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700">
          <ArrowLeft className="h-4 w-4" />
          {tr('Back to Complaints', 'ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ')}
        </Link>
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
          {error || tr('Complaint not found.', 'ದೂರು ಕಂಡುಬಂದಿಲ್ಲ.')}
        </div>
      </div>
    );
  }

  const isVerified = complaint.status !== 'SUBMITTED';
  const isAccepted = isVerified && complaint.status !== 'REJECTED';
  const isAssigned = Boolean(complaint.departmentId || complaint.officialId);
  const canVerifyEdit = complaint.status !== 'RESOLVED';
  const canAssign = isAccepted;
  const canUpdateStatus = isAccepted && isAssigned;
  const canReassign = isAccepted && complaint.status !== 'RESOLVED';
  const isActionTaken = ACTION_TAKEN_STATUSES.has(complaint.status);
  const latestVerifyEntry = [...(complaint.statusHistory || [])]
    .reverse()
    .find((h) => h.status === 'VERIFIED' || h.status === 'REJECTED');
  const latestActionEntry = [...(complaint.statusHistory || [])]
    .reverse()
    .find((h) => ACTION_TAKEN_STATUSES.has(h.status));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {tr('Back to All Complaints', 'ಎಲ್ಲಾ ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ')}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {complaint.panchayatCode && (
            <span className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-1 rounded-lg">
              {tPanchayatName(complaint.panchayatName)} (<span className="font-mono">{complaint.panchayatCode}</span>)
            </span>
          )}
          <span className="font-mono text-sm font-bold text-blue-800 bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
            {complaint.complaintCode}
          </span>
          <StatusBadge status={complaint.status} />
        </div>
      </div>

      {actionMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {actionMsg}
        </div>
      )}
      {actionErr && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {actionErr}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left column: Complaint Info, Photo, Timeline */}
        <div className="xl:col-span-7 space-y-6">
          <div className="gov-card p-6">
            <h1 className="text-xl font-bold text-slate-900">{complaint.title}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {tr('Category:', 'ವರ್ಗ:')} <span className="font-medium text-slate-700">{tCategory(complaint.categoryName)}</span> •{' '}
              {tr('Submitted', 'ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ')} {formatDateTime(complaint.submittedAt)}
            </p>

            <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {tr('Complaint Description', 'ದೂರಿನ ವಿವರ')}
              </div>
              <p className="mt-1.5 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {complaint.description}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-slate-200 pt-4">
              <div>
                <div className="text-xs font-semibold uppercase text-slate-500">
                  {tr('Citizen Details', 'ನಾಗರಿಕರ ವಿವರಗಳು')}
                </div>
                <div className="mt-1 font-semibold text-slate-900">{complaint.citizenName}</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                  <Phone className="h-3.5 w-3.5" /> {complaint.citizenMobile}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                  <Mail className="h-3.5 w-3.5" /> {complaint.citizenEmail}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase text-slate-500">
                  {tr('Location Verification', 'ಸ್ಥಳ ಪರಿಶೀಲನೆ')}
                </div>
                <div className="mt-1 flex items-start gap-1.5 font-medium text-slate-900">
                  <MapPin className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                  <span>
                    {complaint.villageName} — {complaint.locationDetails}
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  {tr('Assigned Dept:', 'ನಿಯೋಜಿತ ಇಲಾಖೆ:')}{' '}
                  <span className="font-medium text-slate-700">{complaint.departmentName || tr('None', 'ಯಾವುದೂ ಇಲ್ಲ')}</span>
                </div>
                <div className="text-xs text-slate-500">
                  {tr('Responsible Official:', 'ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿ:')}{' '}
                  <span className="font-medium text-slate-700">
                    {complaint.officialName ? `${complaint.officialName} (${complaint.officialMobile})` : tr('None', 'ಯಾರೂ ಇಲ್ಲ')}
                  </span>
                </div>
              </div>
            </div>

            {(complaint.adminRemarks || complaint.resolutionRemarks) && (
              <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                {complaint.adminRemarks && (
                  <div className="rounded-lg bg-blue-50/60 border border-blue-200 p-3.5 text-sm">
                    <span className="font-semibold text-blue-900">{tr('Latest Admin Remarks:', 'ಇತ್ತೀಚಿನ ಅಧಿಕಾರಿ ಟಿಪ್ಪಣಿ:')} </span>
                    <span className="text-slate-800">{complaint.adminRemarks}</span>
                  </div>
                )}
                {complaint.resolutionRemarks && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 text-sm">
                    <span className="font-semibold text-emerald-900">
                      {tr('Resolution Remarks', 'ಪರಿಹಾರ ಟಿಪ್ಪಣಿ')} ({formatDateTime(complaint.resolvedAt)}):{' '}
                    </span>
                    <span className="text-emerald-950">{complaint.resolutionRemarks}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="gov-card p-6">
            <h2 className="text-base font-bold text-slate-900 mb-3">
              {tr('Uploaded Supporting Photograph', 'ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾದ ಪೋಷಕ ಫೋಟೋ')}
            </h2>
            <AuthenticatedPhoto filename={complaint.imagePath} />
          </div>

          {(complaint.status === 'RESOLVED' || complaint.resolvedImagePath) && (
            <div className="gov-card p-6 border-emerald-200/80">
              <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                <Camera className="h-4 w-4 text-emerald-700" />
                {tr('Result / Resolved Photograph', 'ಫಲಿತಾಂಶ / ಪರಿಹಾರದ ಫೋಟೋ')}
              </h2>
              <p className="text-xs text-slate-500 mb-3">
                {tr('Completed work proof uploaded after resolving the grievance', 'ದೂರನ್ನು ಪರಿಹರಿಸಿದ ನಂತರ ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾದ ಪೂರ್ಣಗೊಂಡ ಕೆಲಸದ ಪುರಾವೆ')}
              </p>
              {complaint.resolvedImagePath ? (
                <AuthenticatedPhoto
                  filename={complaint.resolvedImagePath}
                  alt={tr('Resolved work result photograph', 'ಪರಿಹರಿಸಿದ ಕೆಲಸದ ಫಲಿತಾಂಶದ ಫೋಟೋ')}
                />
              ) : (
                <div className="rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 px-4 py-5 text-sm text-slate-600">
                  {tr(
                    'No result photograph posted yet. Upload one in Step 3 on the right.',
                    'ಇನ್ನೂ ಯಾವುದೇ ಫಲಿತಾಂಶದ ಫೋಟೋ ಪೋಸ್ಟ್ ಮಾಡಿಲ್ಲ. ಬಲಭಾಗದ ಹಂತ 3 ರಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'
                  )}
                </div>
              )}
            </div>
          )}

          <div className="gov-card p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              {tr('Audit & Status History', 'ತಪಾಸಣೆ ಮತ್ತು ಸ್ಥಿತಿ ಇತಿಹಾಸ')}
            </h2>
            <ComplaintTimeline history={complaint.statusHistory} />
          </div>
        </div>

        {/* Right column: Admin Workflow Actions */}
        <div className="xl:col-span-5 space-y-6">
          {/* 1. Verify Complaint Details */}
          <div className="gov-card p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {tr('1. Verify Complaint Details', '1. ದೂರಿನ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ')}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {tr(
                    'Review description, location, and photo, then verify or reject with remarks.',
                    'ವಿವರ, ಸ್ಥಳ ಮತ್ತು ಫೋಟೋವನ್ನು ಪರಿಶೀಲಿಸಿ, ನಂತರ ಟಿಪ್ಪಣಿಗಳೊಂದಿಗೆ ಅಂಗೀಕರಿಸಿ ಅಥವಾ ತಿರಸ್ಕರಿಸಿ.'
                  )}
                </p>
              </div>
              {isVerified && !editingVerify && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    complaint.status === 'REJECTED'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {complaint.status === 'REJECTED' ? (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> {tStatus('REJECTED', 'Rejected')}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> {tStatus('VERIFIED', 'Verified')}
                    </>
                  )}
                </span>
              )}
            </div>

            {isVerified && !editingVerify ? (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  {complaint.status === 'REJECTED' ? (
                    <>
                      <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                      <span>{tr('Complaint Marked as Rejected', 'ದೂರನ್ನು ತಿರಸ್ಕರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ')}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                      <span>{tr('Complaint Details Verified', 'ದೂರಿನ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ')}</span>
                    </>
                  )}
                </div>
                {(latestVerifyEntry?.remarks || complaint.adminRemarks) && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">{tr('Remarks:', 'ಟಿಪ್ಪಣಿಗಳು:')}</span>{' '}
                    {latestVerifyEntry?.remarks || complaint.adminRemarks}
                  </p>
                )}
                {canVerifyEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyRemarks(complaint.adminRemarks || '');
                      setEditingVerify(true);
                    }}
                    className="btn-secondary !py-1.5 !px-3 !text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {tr('Edit / Change', 'ತಿದ್ದುಪಡಿ / ಬದಲಿಸಿ')}
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <textarea
                  rows={2}
                  value={verifyRemarks}
                  onChange={(e) => setVerifyRemarks(e.target.value)}
                  placeholder={tr('Verification or rejection remarks...', 'ಪರಿಶೀಲನೆ ಅಥವಾ ತಿರಸ್ಕಾರದ ಟಿಪ್ಪಣಿಗಳು...')}
                  className="gov-input"
                />
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleVerify(true)}
                    className="btn-primary flex-1 bg-sky-700 hover:bg-sky-800"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {tr('Verify & Accept', 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅಂಗೀಕರಿಸಿ')}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleVerify(false)}
                    className="btn-secondary flex-1 border-rose-300 text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="h-4 w-4" />
                    {tr('Reject', 'ತಿರಸ್ಕರಿಸಿ')}
                  </button>
                </div>
                {editingVerify && (
                  <button
                    type="button"
                    onClick={() => setEditingVerify(false)}
                    className="btn-secondary w-full !py-1.5 !text-xs"
                  >
                    {t('cancel')}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 2. Assign Department & Forward to Responsible Official */}
          <div className={`gov-card p-6 space-y-4 ${!canAssign ? 'bg-slate-50/70' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className={`h-4 w-4 ${canAssign ? 'text-blue-700' : 'text-slate-400'}`} />
                  {tr('2. Assign Department & Forward to Official', '2. ಇಲಾಖೆ ನಿಯೋಜಿಸಿ ಮತ್ತು ಅಧಿಕಾರಿಗೆ ಕಳುಹಿಸಿ')}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {tr(
                    'Route to the concerned Panchayat department and responsible field officer.',
                    'ಸಂಬಂಧಿತ ಪಂಚಾಯಿತಿ ಇಲಾಖೆ ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತ ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿಗೆ ಕಳುಹಿಸಿ.'
                  )}
                </p>
              </div>
              {!canAssign ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 shrink-0">
                  <Lock className="h-3.5 w-3.5" />
                  {tr('Locked', 'ಲಾಕ್ ಆಗಿದೆ')}
                </span>
              ) : (
                isAssigned &&
                !editingAssign && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 shrink-0">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {tStatus('ASSIGNED', 'Assigned')}
                  </span>
                )
              )}
            </div>

            {!canAssign ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <Lock className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  {complaint.status === 'REJECTED'
                    ? tr(
                        'This complaint was rejected in Step 1. Use "Edit / Change" in Step 1 to verify & accept before assigning.',
                        'ಈ ದೂರನ್ನು ಹಂತ 1 ರಲ್ಲಿ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ. ನಿಯೋಜಿಸುವ ಮೊದಲು ಹಂತ 1 ರಲ್ಲಿ "ತಿದ್ದುಪಡಿ / ಬದಲಿಸಿ" ಬಳಸಿ ಪರಿಶೀಲಿಸಿ ಅಂಗೀಕರಿಸಿ.'
                      )
                    : tr(
                        'Step 1 Required: Please verify and accept the complaint details in Step 1 before assigning a department and official.',
                        'ಹಂತ 1 ಅಗತ್ಯವಿದೆ: ಇಲಾಖೆ ಮತ್ತು ಅಧಿಕಾರಿಯನ್ನು ನಿಯೋಜಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಹಂತ 1 ರಲ್ಲಿ ದೂರಿನ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಅಂಗೀಕರಿಸಿ.'
                      )}
                </span>
              </div>
            ) : isAssigned && !editingAssign ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>{tr('Assigned & Forwarded', 'ನಿಯೋಜಿಸಿ ಕಳುಹಿಸಲಾಗಿದೆ')}</span>
                </div>

                <div className="space-y-2 text-xs text-slate-700 bg-white rounded-lg border border-emerald-100 p-3">
                  <div>
                    <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                      {tr('Assigned Department', 'ನಿಯೋಜಿತ ಇಲಾಖೆ')}
                    </span>
                    <div className="mt-0.5 text-sm font-semibold text-slate-900">
                      {complaint.departmentName || '—'}
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-2">
                    <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                      {tr('Responsible Assignee', 'ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿ')}
                    </span>
                    {complaint.officialName ? (
                      <div className="mt-0.5">
                        <div className="text-sm font-semibold text-slate-900">
                          {complaint.officialName}
                        </div>
                        <div className="text-xs text-slate-600">
                          {complaint.officialDesignation}
                          {complaint.officialMobile ? ` • ${complaint.officialMobile}` : ''}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-0.5 text-slate-500">
                        {tr('Department level (no specific official selected)', 'ಇಲಾಖಾ ಮಟ್ಟದಲ್ಲಿ (ನಿರ್ದಿಷ್ಟ ಅಧಿಕಾರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿಲ್ಲ)')}
                      </div>
                    )}
                  </div>
                </div>

                {canReassign ? (
                  <button
                    type="button"
                    onClick={openEditAssign}
                    className="btn-secondary !py-1.5 !px-3 !text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {tr('Edit / Change Assignee', 'ಅಧಿಕಾರಿ ತಿದ್ದುಪಡಿ / ಬದಲಿಸಿ')}
                  </button>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    {tr(
                      'Reopen status in Step 3 to change the assigned department or official.',
                      'ನಿಯೋಜಿತ ಇಲಾಖೆ ಅಥವಾ ಅಧಿಕಾರಿಯನ್ನು ಬದಲಾಯಿಸಲು ಹಂತ 3 ರಲ್ಲಿ ಸ್ಥಿತಿಯನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ.'
                    )}
                  </p>
                )}
              </div>
            ) : (
              <form onSubmit={handleAssign} className="space-y-4">
                <div>
                  <label className="gov-label">{tr('Concerned Department', 'ಸಂಬಂಧಿತ ಇಲಾಖೆ')}</label>
                  <select
                    value={departmentId}
                    onChange={(e) => {
                      setDepartmentId(e.target.value);
                      setOfficialId('');
                    }}
                    className="gov-input"
                  >
                    <option value="">{tr('-- Select Department --', '-- ಇಲಾಖೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ --')}</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="gov-label">{tr('Responsible Official', 'ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿ')}</label>
                  <select
                    value={officialId}
                    onChange={(e) => setOfficialId(e.target.value)}
                    className="gov-input"
                  >
                    <option value="">{tr('-- Select Responsible Official --', '-- ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ --')}</option>
                    {filteredOfficials.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.fullName} — {o.designation}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="gov-label">{tr('Assignment Note (Optional)', 'ನಿಯೋಜನೆ ಸೂಚನೆ (ಐಚ್ಛಿಕ)')}</label>
                  <input
                    type="text"
                    value={assignRemarks}
                    onChange={(e) => setAssignRemarks(e.target.value)}
                    placeholder={tr('Instructions for department / official', 'ಇಲಾಖೆ / ಅಧಿಕಾರಿಗೆ ಸೂಚನೆಗಳು')}
                    className="gov-input"
                  />
                </div>

                <div className="flex gap-2.5">
                  <button type="submit" disabled={saving} className="btn-primary flex-1">
                    <UserCheck className="h-4 w-4" />
                    {editingAssign
                      ? tr('Save Assignee Changes', 'ಅಧಿಕಾರಿ ಬದಲಾವಣೆ ಉಳಿಸಿ')
                      : tr('Assign & Forward Official', 'ನಿಯೋಜಿಸಿ ಅಧಿಕಾರಿಗೆ ಕಳುಹಿಸಿ')}
                  </button>
                  {editingAssign && (
                    <button
                      type="button"
                      onClick={() => setEditingAssign(false)}
                      className="btn-secondary"
                    >
                      {t('cancel')}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* 3. Take Action / Update Status / Resolve */}
          <div className={`gov-card p-6 space-y-4 ${!canUpdateStatus ? 'bg-slate-50/70' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Wrench className={`h-4 w-4 ${canUpdateStatus ? 'text-blue-700' : 'text-slate-400'}`} />
                  {tr('3. Take Action & Update Status', '3. ಕ್ರಮ ಕೈಗೊಳ್ಳಿ ಮತ್ತು ಸ್ಥಿತಿ ನವೀಕರಿಸಿ')}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {tr(
                    'Update field progress or mark the complaint as Resolved with resolution remarks.',
                    'ಕ್ಷೇತ್ರ ಪ್ರಗತಿಯನ್ನು ನವೀಕರಿಸಿ ಅಥವಾ ಪರಿಹಾರ ಟಿಪ್ಪಣಿಗಳೊಂದಿಗೆ ದೂರನ್ನು ಪರಿಹಾರವಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ.'
                  )}
                </p>
              </div>
              {!canUpdateStatus ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 shrink-0">
                  <Lock className="h-3.5 w-3.5" />
                  {tr('Locked', 'ಲಾಕ್ ಆಗಿದೆ')}
                </span>
              ) : (
                isActionTaken &&
                !editingAction && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 shrink-0">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {tStatus(complaint.status, complaint.statusLabel)}
                  </span>
                )
              )}
            </div>

            {!canUpdateStatus ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <Lock className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  {complaint.status === 'SUBMITTED'
                    ? tr(
                        'Steps 1 & 2 Required: First verify the complaint in Step 1, then assign a department and official in Step 2.',
                        'ಹಂತ 1 ಮತ್ತು 2 ಅಗತ್ಯವಿದೆ: ಮೊದಲು ಹಂತ 1 ರಲ್ಲಿ ದೂರನ್ನು ಪರಿಶೀಲಿಸಿ, ನಂತರ ಹಂತ 2 ರಲ್ಲಿ ಇಲಾಖೆ ಮತ್ತು ಅಧಿಕಾರಿಯನ್ನು ನಿಯೋಜಿಸಿ.'
                      )
                    : complaint.status === 'REJECTED'
                    ? tr(
                        'This complaint was rejected in Step 1. Re-verify & accept in Step 1 and assign an official before taking action.',
                        'ಈ ದೂರನ್ನು ಹಂತ 1 ರಲ್ಲಿ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ. ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಮೊದಲು ಹಂತ 1 ರಲ್ಲಿ ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ ಅಂಗೀಕರಿಸಿ ಮತ್ತು ಅಧಿಕಾರಿಯನ್ನು ನಿಯೋಜಿಸಿ.'
                      )
                    : tr(
                        'Step 2 Required: Please assign a concerned department and responsible official in Step 2 before updating the complaint status.',
                        'ಹಂತ 2 ಅಗತ್ಯವಿದೆ: ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಹಂತ 2 ರಲ್ಲಿ ಸಂಬಂಧಿತ ಇಲಾಖೆ ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿಯನ್ನು ನಿಯೋಜಿಸಿ.'
                      )}
                </span>
              </div>
            ) : isActionTaken && !editingAction ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>
                      {tr('Action Recorded', 'ಕ್ರಮ ದಾಖಲಾಗಿದೆ')} ({tStatus(complaint.status, complaint.statusLabel)})
                    </span>
                  </div>
                  <StatusBadge status={complaint.status} />
                </div>

                <div className="space-y-2 text-xs text-slate-700 bg-white rounded-lg border border-emerald-100 p-3">
                  <div>
                    <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                      {complaint.status === 'RESOLVED'
                        ? tr('Resolution Remarks', 'ಪರಿಹಾರ ಟಿಪ್ಪಣಿಗಳು')
                        : tr('Action Remarks', 'ಕ್ರಮದ ಟಿಪ್ಪಣಿಗಳು')}
                    </span>
                    <p className="mt-0.5 text-sm text-slate-900">
                      {complaint.status === 'RESOLVED'
                        ? complaint.resolutionRemarks
                        : latestActionEntry?.remarks || complaint.adminRemarks || tr('Status updated.', 'ಸ್ಥಿತಿ ನವೀಕರಿಸಲಾಗಿದೆ.')}
                    </p>
                  </div>
                  {(complaint.resolvedAt || latestActionEntry?.changedAt) && (
                    <div className="text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                      {tr('Updated on', 'ನವೀಕರಿಸಿದ ದಿನಾಂಕ')}{' '}
                      {formatDateTime(complaint.resolvedAt || latestActionEntry?.changedAt)}
                      {latestActionEntry?.updatedByName ? ` — ${latestActionEntry.updatedByName}` : ''}
                    </div>
                  )}
                </div>

                {complaint.status === 'RESOLVED' && (
                  <form
                    onSubmit={handlePostResolvedPhoto}
                    className="rounded-lg border border-emerald-200 bg-white p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Camera className="h-3.5 w-3.5 text-emerald-700" />
                        {complaint.resolvedImagePath
                          ? tr('Update Result / Resolved Photo', 'ಫಲಿತಾಂಶ / ಪರಿಹಾರದ ಫೋಟೋವನ್ನು ನವೀಕರಿಸಿ')
                          : tr('Post Result / Resolved Photo', 'ಫಲಿತಾಂಶ / ಪರಿಹಾರದ ಫೋಟೋವನ್ನು ಪೋಸ್ಟ್ ಮಾಡಿ')}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {tr('JPG, PNG, WEBP (Max 5 MB)', 'JPG, PNG, WEBP (ಗರಿಷ್ಠ 5 MB)')}
                      </span>
                    </div>

                    {complaint.resolvedImagePath && !resolvedPhotoPreview && (
                      <AuthenticatedPhoto
                        filename={complaint.resolvedImagePath}
                        alt={tr('Posted resolution result photograph', 'ಪೋಸ್ಟ್ ಮಾಡಲಾದ ಪರಿಹಾರ ಫಲಿತಾಂಶದ ಫೋಟೋ')}
                      />
                    )}

                    {resolvedPhotoPreview && (
                      <img
                        src={resolvedPhotoPreview}
                        alt={tr('Selected result preview', 'ಆಯ್ಕೆಮಾಡಿದ ಫಲಿತಾಂಶದ ಪೂರ್ವವೀಕ್ಷಣೆ')}
                        className="max-h-40 w-full rounded-lg border border-slate-200 object-contain bg-slate-50"
                      />
                    )}

                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleResolvedPhotoSelect}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={uploadingPhoto || !resolvedPhoto}
                        className="btn-primary !py-1.5 !px-3 !text-xs bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingPhoto
                          ? tr('Uploading...', 'ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ...')
                          : complaint.resolvedImagePath
                          ? tr('Replace Result Photo', 'ಫಲಿತಾಂಶದ ಫೋಟೋ ಬದಲಾಯಿಸಿ')
                          : tr('Post Result Photo', 'ಫಲಿತಾಂಶದ ಫೋಟೋ ಪೋಸ್ಟ್ ಮಾಡಿ')}
                      </button>
                      {resolvedPhoto && (
                        <button
                          type="button"
                          onClick={clearResolvedPhotoSelection}
                          className="btn-secondary !py-1.5 !px-3 !text-xs"
                        >
                          {tr('Clear', 'ತೆರವುಗೊಳಿಸಿ')}
                        </button>
                      )}
                    </div>
                  </form>
                )}

                <button
                  type="button"
                  onClick={openEditAction}
                  className="btn-secondary !py-1.5 !px-3 !text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {tr('Edit / Change Action', 'ಕ್ರಮ ತಿದ್ದುಪಡಿ / ಬದಲಿಸಿ')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleStatusUpdate} className="space-y-4">
                <div>
                  <label className="gov-label">{tr('Complaint Status *', 'ದೂರಿನ ಸ್ಥಿತಿ *')}</label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="gov-input"
                  >
                    <option value="ASSIGNED">{tStatus('ASSIGNED', 'Assigned')}</option>
                    <option value="IN_PROGRESS">{tStatus('IN_PROGRESS', 'In Progress')}</option>
                    <option value="RESOLVED">{tStatus('RESOLVED', 'Resolved')}</option>
                    <option value="REJECTED">{tStatus('REJECTED', 'Rejected')}</option>
                  </select>
                </div>

                <div>
                  <label className="gov-label">
                    {targetStatus === 'RESOLVED'
                      ? tr('Resolution Remarks *', 'ಪರಿಹಾರ ಟಿಪ್ಪಣಿಗಳು *')
                      : tr('Action Remarks', 'ಕ್ರಮದ ಟಿಪ್ಪಣಿಗಳು')}
                  </label>
                  <textarea
                    rows={3}
                    value={actionRemarks}
                    onChange={(e) => setActionRemarks(e.target.value)}
                    placeholder={
                      targetStatus === 'RESOLVED'
                        ? tr('Describe the completed resolution work...', 'ಪೂರ್ಣಗೊಂಡ ಪರಿಹಾರ ಕಾರ್ಯವನ್ನು ವಿವರಿಸಿ...')
                        : tr('Enter field action update or remarks...', 'ಕ್ಷೇತ್ರ ಕ್ರಮದ ನವೀಕರಣ ಅಥವಾ ಟಿಪ್ಪಣಿಗಳನ್ನು ನಮೂದಿಸಿ...')
                    }
                    className="gov-input"
                  />
                </div>

                {targetStatus === 'RESOLVED' && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-2.5">
                    <label className="gov-label !mb-0 flex items-center gap-1.5">
                      <Camera className="h-3.5 w-3.5 text-emerald-700" />
                      {complaint.resolvedImagePath
                        ? tr(
                            'Replace Result / Resolved Photograph (Optional — current photo already posted)',
                            'ಫಲಿತಾಂಶ / ಪರಿಹಾರದ ಫೋಟೋ ಬದಲಾಯಿಸಿ (ಐಚ್ಛಿಕ — ಪ್ರಸ್ತುತ ಫೋಟೋ ಈಗಾಗಲೇ ಪೋಸ್ಟ್ ಆಗಿದೆ)'
                          )
                        : tr(
                            'Result / Resolved Photograph * (Required to Complete)',
                            'ಫಲಿತಾಂಶ / ಪರಿಹಾರದ ಫೋಟೋ * (ಪೂರ್ಣಗೊಳಿಸಲು ಕಡ್ಡಾಯ)'
                          )}
                    </label>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleResolvedPhotoSelect}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-800 hover:file:bg-emerald-200"
                    />
                    {resolvedPhotoPreview && (
                      <div className="space-y-1.5">
                        <img
                          src={resolvedPhotoPreview}
                          alt={tr('Resolved work preview', 'ಪರಿಹರಿಸಿದ ಕೆಲಸದ ಪೂರ್ವವೀಕ್ಷಣೆ')}
                          className="max-h-40 w-full rounded-lg border border-slate-200 object-contain bg-white"
                        />
                        <button
                          type="button"
                          onClick={clearResolvedPhotoSelection}
                          className="text-xs font-medium text-rose-600 hover:underline"
                        >
                          {tr('Remove selected photo', 'ಆಯ್ಕೆಮಾಡಿದ ಫೋಟೋ ತೆಗೆದುಹಾಕಿ')}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2.5">
                  <button
                    type="submit"
                    disabled={saving}
                    className={`btn-primary flex-1 ${
                      targetStatus === 'RESOLVED' ? 'bg-emerald-700 hover:bg-emerald-800' : ''
                    }`}
                  >
                    {saving
                      ? tr('Updating...', 'ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ...')
                      : targetStatus === 'RESOLVED'
                      ? tr('Mark Complaint as Resolved', 'ದೂರನ್ನು ಪರಿಹಾರವಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ')
                      : tr('Update Complaint Status', 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ')}
                  </button>
                  {editingAction && (
                    <button
                      type="button"
                      onClick={() => setEditingAction(false)}
                      className="btn-secondary"
                    >
                      {t('cancel')}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Citizen Feedback Preview */}
          {complaint.feedback && (
            <div className="gov-card p-6">
              <h2 className="text-base font-bold text-slate-900">
                {tr('Citizen Feedback', 'ನಾಗರಿಕರ ಪ್ರತಿಕ್ರಿಯೆ')}
              </h2>
              <div className="mt-3 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= complaint.feedback.rating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
                <span className="ml-2 text-xs font-semibold text-slate-700">
                  {complaint.feedback.rating} / 5
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{complaint.feedback.message}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
