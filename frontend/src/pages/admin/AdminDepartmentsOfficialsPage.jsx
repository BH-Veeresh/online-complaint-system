import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  UserPlus,
  Plus,
  AlertCircle,
  CheckCircle2,
  Phone,
  Mail,
  Trash2,
  Users,
} from 'lucide-react';
import { TwoColumnCardsSkeleton } from '../../components/SkeletonLoaders';
import apiClient, { getErrorMessage } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';

const createEmptyOfficial = () => ({
  fullName: '',
  designation: '',
  mobileNumber: '',
  email: '',
});

export default function AdminDepartmentsOfficialsPage() {
  const { tr } = useLanguage();
  const [departments, setDepartments] = useState([]);
  const [officials, setOfficials] = useState([]);
  const [filterDeptId, setFilterDeptId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [deptForm, setDeptForm] = useState({
    name: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
  });

  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [officialRows, setOfficialRows] = useState([createEmptyOfficial()]);
  const [saving, setSaving] = useState(false);
  const officialFormRef = useRef(null);

  const loadAll = () => {
    setLoading(true);
    Promise.all([apiClient.get('/admin/departments'), apiClient.get('/admin/officials')])
      .then(([dRes, oRes]) => {
        setDepartments(dRes.data);
        setOfficials(oRes.data);
      })
      .catch((err) => setError(getErrorMessage(err, tr('Failed to load departments and officials.', 'ಇಲಾಖೆಗಳು ಮತ್ತು ಅಧಿಕಾರಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ವಿಫಲವಾಗಿದೆ.'))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateDept = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await apiClient.post('/admin/departments', deptForm);
      setDeptForm({ name: '', description: '', contactEmail: '', contactPhone: '' });
      setSelectedDeptId(String(res.data.id));
      setSuccess(
        tr(
          `Department "${res.data.name}" added! You can now add officials to it.`,
          `"${res.data.name}" ಇಲಾಖೆಯನ್ನು ಸೇರಿಸಲಾಗಿದೆ! ನೀವು ಈಗ ಇದಕ್ಕೆ ಅಧಿಕಾರಿಗಳನ್ನು ಸೇರಿಸಬಹುದು.`
        )
      );
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err, tr('Unable to add department.', 'ಇಲಾಖೆಯನ್ನು ಸೇರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')));
    } finally {
      setSaving(false);
    }
  };

  const handleSetRowCount = (countValue) => {
    const parsed = Math.max(1, Math.min(20, Number(countValue) || 1));
    setOfficialRows((prev) => {
      if (parsed === prev.length) return prev;
      if (parsed > prev.length) {
        return [
          ...prev,
          ...Array.from({ length: parsed - prev.length }, () => createEmptyOfficial()),
        ];
      }
      return prev.slice(0, parsed);
    });
  };

  const handleAddRow = () => {
    if (officialRows.length >= 20) return;
    setOfficialRows((prev) => [...prev, createEmptyOfficial()]);
  };

  const handleRemoveRow = (index) => {
    if (officialRows.length <= 1) return;
    setOfficialRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleRowChange = (index, field, value) => {
    setOfficialRows((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? {
              ...row,
              [field]: field === 'mobileNumber' ? value.replace(/\D/g, '') : value,
            }
          : row
      )
    );
  };

  const handleCreateOfficials = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedDeptId) {
      setError(tr('Please select a Department before adding officials.', 'ಅಧಿಕಾರಿಗಳನ್ನು ಸೇರಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಇಲಾಖೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.'));
      return;
    }

    setSaving(true);
    try {
      const res = await apiClient.post('/admin/officials/bulk', {
        departmentId: Number(selectedDeptId),
        officials: officialRows,
      });
      const count = Array.isArray(res.data) ? res.data.length : officialRows.length;
      setOfficialRows([createEmptyOfficial()]);
      setSuccess(
        tr(
          `${count} responsible official${count === 1 ? '' : 's'} added successfully.`,
          `${count} ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.`
        )
      );
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err, tr('Unable to add officials.', 'ಅಧಿಕಾರಿಗಳನ್ನು ಸೇರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAddForDept = (deptId) => {
    setSelectedDeptId(String(deptId));
    officialFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const displayedOfficials = filterDeptId
    ? officials.filter((o) => String(o.department?.id) === String(filterDeptId))
    : officials;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {tr('Departments & Responsible Officials', 'ಇಲಾಖೆಗಳು ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿಗಳು')}
        </h1>
        <p className="text-sm text-slate-500">
          {tr(
            'Manage Gram Panchayat departments and add multiple field officials per department',
            'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಇಲಾಖೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ ಮತ್ತು ಪ್ರತಿ ಇಲಾಖೆಗೆ ಅನೇಕ ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿಗಳನ್ನು ಸೇರಿಸಿ'
          )}
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {success}
        </div>
      )}

      {loading ? (
        <TwoColumnCardsSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Departments Column */}
          <div className="space-y-6">
            <div className="gov-card p-6">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Building2 className="h-4 w-4 text-blue-700" />
                {tr('Panchayat Departments', 'ಪಂಚಾಯಿತಿ ಇಲಾಖೆಗಳು')} ({departments.length})
              </h2>
              <div className="space-y-3">
                {departments.map((d) => {
                  const deptOfficialCount = officials.filter(
                    (o) => Number(o.department?.id) === Number(d.id)
                  ).length;
                  return (
                    <div key={d.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-slate-900 text-sm">{d.name}</div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 shrink-0">
                          <Users className="h-3 w-3" />
                          {deptOfficialCount}{' '}
                          {tr(
                            `Official${deptOfficialCount === 1 ? '' : 's'}`,
                            'ಅಧಿಕಾರಿಗಳು'
                          )}
                        </span>
                      </div>
                      {d.description && <p className="mt-1 text-xs text-slate-600">{d.description}</p>}
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                          {d.contactPhone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3" /> {d.contactPhone}
                            </span>
                          )}
                          {d.contactEmail && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3 w-3" /> {d.contactEmail}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAddForDept(d.id)}
                          className="text-xs font-semibold text-blue-700 hover:underline"
                        >
                          {tr('+ Add Officials', '+ ಅಧಿಕಾರಿಗಳನ್ನು ಸೇರಿಸಿ')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleCreateDept} className="gov-card p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="h-4 w-4 text-blue-700" />
                {tr('Add New Department', 'ಹೊಸ ಇಲಾಖೆಯನ್ನು ಸೇರಿಸಿ')}
              </h3>
              <div>
                <label className="gov-label">{tr('Department Name *', 'ಇಲಾಖೆಯ ಹೆಸರು *')}</label>
                <input
                  type="text"
                  required
                  value={deptForm.name}
                  onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder={tr('e.g., Village Sanitation & Waste Dept', 'ಉದಾ., ಗ್ರಾಮ ನೈರ್ಮಲ್ಯ ಮತ್ತು ತ್ಯಾಜ್ಯ ಇಲಾಖೆ')}
                  className="gov-input"
                />
              </div>
              <div>
                <label className="gov-label">{tr('Description', 'ವಿವರಣೆ')}</label>
                <input
                  type="text"
                  value={deptForm.description}
                  onChange={(e) => setDeptForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder={tr('Scope of responsibilities', 'ಜವಾಬ್ದಾರಿಗಳ ವ್ಯಾಪ್ತಿ')}
                  className="gov-input"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="gov-label">{tr('Contact Email', 'ಸಂಪರ್ಕ ಇಮೇಲ್')}</label>
                  <input
                    type="email"
                    value={deptForm.contactEmail}
                    onChange={(e) => setDeptForm((p) => ({ ...p, contactEmail: e.target.value }))}
                    placeholder="dept@gpportal.gov.in"
                    className="gov-input"
                  />
                </div>
                <div>
                  <label className="gov-label">{tr('Contact Phone', 'ಸಂಪರ್ಕ ದೂರವಾಣಿ')}</label>
                  <input
                    type="text"
                    value={deptForm.contactPhone}
                    onChange={(e) => setDeptForm((p) => ({ ...p, contactPhone: e.target.value }))}
                    placeholder="080-23451009"
                    className="gov-input"
                  />
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full">
                {tr('Add Department', 'ಇಲಾಖೆಯನ್ನು ಸೇರಿಸಿ')}
              </button>
            </form>
          </div>

          {/* Officials Column */}
          <div className="space-y-6">
            <div className="gov-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-blue-700" />
                  {tr('Responsible Officials', 'ಜವಾಬ್ದಾರಿಯುತ ಅಧಿಕಾರಿಗಳು')} ({displayedOfficials.length})
                </h2>
                <select
                  value={filterDeptId}
                  onChange={(e) => setFilterDeptId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                  aria-label={tr('Filter officials by department', 'ಇಲಾಖೆಯ ಮೂಲಕ ಅಧಿಕಾರಿಗಳನ್ನು ಫಿಲ್ಟರ್ ಮಾಡಿ')}
                >
                  <option value="">{tr('All Departments', 'ಎಲ್ಲಾ ಇಲಾಖೆಗಳು')}</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {displayedOfficials.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">
                    {tr('No officials assigned to this department yet.', 'ಈ ಇಲಾಖೆಗೆ ಇನ್ನೂ ಯಾವುದೇ ಅಧಿಕಾರಿಗಳನ್ನು ನಿಯೋಜಿಸಲಾಗಿಲ್ಲ.')}
                  </p>
                ) : (
                  displayedOfficials.map((o) => (
                    <div key={o.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-900 text-sm">{o.fullName}</div>
                          <div className="text-xs text-slate-600">{o.designation}</div>
                        </div>
                        <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                          {o.department?.name}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {o.mobileNumber}
                        </span>
                        {o.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {o.email}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bulk / N-Officials Add Form */}
            <form
              ref={officialFormRef}
              onSubmit={handleCreateOfficials}
              className="gov-card p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-blue-700" />
                  {tr('Add Officials to Department', 'ಇಲಾಖೆಗೆ ಅಧಿಕಾರಿಗಳನ್ನು ಸೇರಿಸಿ')}
                </h3>
                <button
                  type="button"
                  onClick={handleAddRow}
                  disabled={officialRows.length >= 20}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {tr('Add Row', 'ಸಾಲು ಸೇರಿಸಿ')}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="bulk-dept" className="gov-label">{tr('Department *', 'ಇಲಾಖೆ *')}</label>
                  <select
                    id="bulk-dept"
                    required
                    value={selectedDeptId}
                    onChange={(e) => setSelectedDeptId(e.target.value)}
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
                  <label htmlFor="official-count" className="gov-label">
                    {tr('Number of Officials', 'ಅಧಿಕಾರಿಗಳ ಸಂಖ್ಯೆ')}
                  </label>
                  <input
                    id="official-count"
                    type="number"
                    min={1}
                    max={20}
                    value={officialRows.length}
                    onChange={(e) => handleSetRowCount(e.target.value)}
                    className="gov-input"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {officialRows.map((row, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {tr('Official', 'ಅಧಿಕಾರಿ')} #{idx + 1}
                      </span>
                      {officialRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(idx)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {tr('Remove', 'ತೆಗೆದುಹಾಕಿ')}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="gov-label">{tr('Full Name *', 'ಪೂರ್ಣ ಹೆಸರು *')}</label>
                        <input
                          type="text"
                          required
                          value={row.fullName}
                          onChange={(e) => handleRowChange(idx, 'fullName', e.target.value)}
                          placeholder={tr('Official Name', 'ಅಧಿಕಾರಿಯ ಹೆಸರು')}
                          className="gov-input"
                        />
                      </div>
                      <div>
                        <label className="gov-label">{tr('Designation *', 'ಹುದ್ದೆ *')}</label>
                        <input
                          type="text"
                          required
                          value={row.designation}
                          onChange={(e) => handleRowChange(idx, 'designation', e.target.value)}
                          placeholder={tr('e.g., Field Supervisor', 'ಉದಾ., ಕ್ಷೇತ್ರ ಮೇಲ್ವಿಚಾರಕ')}
                          className="gov-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="gov-label">{tr('Mobile Number *', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *')}</label>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          value={row.mobileNumber}
                          onChange={(e) => handleRowChange(idx, 'mobileNumber', e.target.value)}
                          placeholder={tr('10-digit mobile', '10 ಅಂಕಿಯ ಮೊಬೈಲ್')}
                          className="gov-input"
                        />
                      </div>
                      <div>
                        <label className="gov-label">{tr('Email (Optional)', 'ಇಮೇಲ್ (ಐಚ್ಛಿಕ)')}</label>
                        <input
                          type="email"
                          value={row.email}
                          onChange={(e) => handleRowChange(idx, 'email', e.target.value)}
                          placeholder="officer@gpportal.gov.in"
                          className="gov-input"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving
                  ? tr('Saving Officials...', 'ಅಧಿಕಾರಿಗಳನ್ನು ಉಳಿಸಲಾಗುತ್ತಿದೆ...')
                  : tr(
                      `Add ${officialRows.length} Official${officialRows.length === 1 ? '' : 's'} to Department`,
                      `${officialRows.length} ಅಧಿಕಾರಿಗಳನ್ನು ಇಲಾಖೆಗೆ ಸೇರಿಸಿ`
                    )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
