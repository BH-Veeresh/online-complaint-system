import { useEffect, useState } from 'react';
import { Landmark, Plus, Trophy, AlertCircle, CheckCircle2, Phone, Mail } from 'lucide-react';
import { TwoColumnCardsSkeleton } from '../../components/SkeletonLoaders';
import { getPerformanceTier } from '../../components/PanchayatRankingWidget';
import apiClient, { getErrorMessage } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { getNextOfficeNumber } from '../../utils/formatters';

export default function AdminPanchayatsPage() {
  const { tr, lang, tPanchayatName, tPlace } = useLanguage();
  const [panchayats, setPanchayats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    officeNumber: '',
    name: '',
    taluk: '',
    district: '',
    address: '',
    contactPhone: '',
    contactEmail: '',
  });

  const loadPanchayats = () => {
    setLoading(true);
    apiClient
      .get('/admin/panchayats')
      .then((res) => {
        setPanchayats(res.data);
        setForm((prev) => ({
          ...prev,
          officeNumber: getNextOfficeNumber(res.data),
        }));
      })
      .catch((err) => setError(getErrorMessage(err, tr('Failed to load Gram Panchayat offices.', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ವಿಫಲವಾಗಿದೆ.'))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPanchayats();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const cleanNumber = (form.officeNumber || '').replace(/\D/g, '');
      const res = await apiClient.post('/admin/panchayats', {
        ...form,
        officeCode: cleanNumber ? `GP-OFF-${cleanNumber}` : '',
      });
      setForm({
        officeNumber: '',
        name: '',
        taluk: '',
        district: '',
        address: '',
        contactPhone: '',
        contactEmail: '',
      });
      setSuccess(
        tr(
          `Gram Panchayat office added! Admin login created: ${res.data.adminUsername} / Admin@123`,
          `ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಸೇರಿಸಲಾಗಿದೆ! ಆಡಳಿತ ಲಾಗಿನ್ ರಚಿಸಲಾಗಿದೆ: ${res.data.adminUsername} / Admin@123`
        )
      );
      loadPanchayats();
    } catch (err) {
      setError(getErrorMessage(err, tr('Unable to register Gram Panchayat office.', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ನೋಂದಾಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')));
    } finally {
      setSaving(false);
    }
  };

  const cleanNumber = (form.officeNumber || '').replace(/\D/g, '');
  const fullOfficeCode = cleanNumber ? `GP-OFF-${cleanNumber}` : '';
  const existingByCode = fullOfficeCode
    ? panchayats.find((gp) => (gp.officeCode || '').toUpperCase() === fullOfficeCode)
    : null;
  const existingByName = (form.name || '').trim()
    ? panchayats.find(
        (gp) => (gp.name || '').trim().toLowerCase() === (form.name || '').trim().toLowerCase()
      )
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Landmark className="h-6 w-6 text-blue-700" />
          {tr('Gram Panchayat Offices & Rankings', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳು ಮತ್ತು ಶ್ರೇಯಾಂಕ')}
        </h1>
        <p className="text-sm text-slate-500">
          {tr(
            'Manage registered Gram Panchayat offices, their unique office IDs, and live resolution rankings',
            'ನೋಂದಾಯಿತ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳು, ಅವುಗಳ ವಿಶಿಷ್ಟ ಕಚೇರಿ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ನೇರ ಪರಿಹಾರ ಶ್ರೇಯಾಂಕಗಳನ್ನು ನಿರ್ವಹಿಸಿ'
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
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8 gov-card overflow-hidden">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-600" />
                {tr('Registered Offices', 'ನೋಂದಾಯಿತ ಕಚೇರಿಗಳು')} ({panchayats.length})
              </h2>
              <span className="text-xs text-slate-500">
                {tr('Sorted by Solved % Rank', 'ಪರಿಹರಿಸಿದ % ಶ್ರೇಯಾಂಕದ ಪ್ರಕಾರ')}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">{tr('Rank', 'ಶ್ರೇಣಿ')}</th>
                    <th className="px-5 py-3.5">{tr('Unique ID', 'ವಿಶಿಷ್ಟ ಸಂಖ್ಯೆ')}</th>
                    <th className="px-5 py-3.5">{tr('Office Details', 'ಕಚೇರಿ ವಿವರಗಳು')}</th>
                    <th className="px-5 py-3.5 text-center">{tr('Given', 'ಸಲ್ಲಿಕೆ')}</th>
                    <th className="px-5 py-3.5 text-center">{tr('Solved', 'ಪರಿಹಾರ')}</th>
                    <th className="px-5 py-3.5">{tr('Solved %', 'ಪರಿಹಾರ %')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {panchayats.map((gp) => {
                    const tier = getPerformanceTier(gp.resolutionPercentage, gp.totalComplaints, lang);
                    return (
                      <tr key={gp.id} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-5 py-4 font-bold text-slate-800">
                          #{gp.rank}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-blue-700">
                          {gp.officeCode}
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{tPanchayatName(gp.name)}</div>
                          <div className="text-xs text-slate-500">
                            {tPlace(gp.taluk)}, {tPlace(gp.district)}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-slate-500">
                            {gp.contactPhone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {gp.contactPhone}
                              </span>
                            )}
                            {gp.contactEmail && (
                              <span className="inline-flex items-center gap-1">
                                <Mail className="h-3 w-3" /> {gp.contactEmail}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-center font-semibold">
                          {gp.totalComplaints}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-center font-semibold text-emerald-700">
                          {gp.resolvedComplaints}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tier.badge}`}
                          >
                            {gp.resolutionPercentage}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="xl:col-span-4 gov-card p-6 space-y-4 h-fit">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-4 w-4 text-blue-700" />
              {tr('Add Gram Panchayat Office', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ಸೇರಿಸಿ')}
            </h2>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-slate-700">
                  {tr('Unique Office ID *', 'ವಿಶಿಷ್ಟ ಕಚೇರಿ ಸಂಖ್ಯೆ *')}
                </label>
                <span className="text-[11px] font-medium text-blue-700">
                  {tr('Edit number only', 'ಸಂಖ್ಯೆಯನ್ನು ಮಾತ್ರ ಬದಲಿಸಿ')}
                </span>
              </div>
              <div
                className={`flex items-stretch rounded-lg border bg-white overflow-hidden focus-within:ring-2 transition ${
                  existingByCode
                    ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/20'
                    : 'border-slate-300 focus-within:border-blue-600 focus-within:ring-blue-600/20'
                }`}
              >
                <span className="inline-flex shrink-0 items-center whitespace-nowrap border-r border-slate-200 bg-slate-100 px-3 font-mono text-sm font-semibold text-slate-700 select-none">
                  GP-OFF-
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  required
                  value={form.officeNumber || ''}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, officeNumber: e.target.value.replace(/\D/g, '') }))
                  }
                  placeholder="106"
                  className="w-full px-3 py-2.5 font-mono text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                />
              </div>
              {existingByCode && (
                <p className="mt-1 text-xs font-medium text-rose-700">
                  {tr('Already existed:', 'ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ:')} {existingByCode.name} ({existingByCode.officeCode}).
                </p>
              )}
            </div>
            <div>
              <label className="gov-label">{tr('Gram Panchayat Name *', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಹೆಸರು *')}</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder={tr('e.g., Nelamangala Gram Panchayat', 'ಉದಾ., ನೆಲಮಂಗಲ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ')}
                className={`gov-input ${existingByName ? 'border-rose-400' : ''}`}
              />
              {existingByName && (
                <p className="mt-1 text-xs font-medium text-rose-700">
                  {tr('Already exists', 'ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ')} ({existingByName.officeCode}).
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="gov-label">{tr('Taluk *', 'ತಾಲ್ಲೂಕು *')}</label>
                <input
                  type="text"
                  required
                  value={form.taluk}
                  onChange={(e) => setForm((p) => ({ ...p, taluk: e.target.value }))}
                  placeholder={tr('Taluk', 'ತಾಲ್ಲೂಕು')}
                  className="gov-input"
                />
              </div>
              <div>
                <label className="gov-label">{tr('District *', 'ಜಿಲ್ಲೆ *')}</label>
                <input
                  type="text"
                  required
                  value={form.district}
                  onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                  placeholder={tr('District', 'ಜಿಲ್ಲೆ')}
                  className="gov-input"
                />
              </div>
            </div>
            <div>
              <label className="gov-label">{tr('Office Address *', 'ಕಚೇರಿ ವಿಳಾಸ *')}</label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder={tr('Panchayat Bhavan Address', 'ಪಂಚಾಯಿತಿ ಭವನ ವಿಳಾಸ')}
                className="gov-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="gov-label">{tr('Phone', 'ದೂರವಾಣಿ')}</label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
                  placeholder="080-23451066"
                  className="gov-input"
                />
              </div>
              <div>
                <label className="gov-label">{tr('Email', 'ಇಮೇಲ್')}</label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
                  placeholder="office@gp.gov.in"
                  className="gov-input"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving || Boolean(existingByCode || existingByName)}
              className="btn-primary w-full"
            >
              {saving
                ? tr('Adding Office...', 'ಕಚೇರಿ ಸೇರಿಸಲಾಗುತ್ತಿದೆ...')
                : tr('Register Office', 'ಕಚೇರಿಯನ್ನು ನೋಂದಾಯಿಸಿ')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
