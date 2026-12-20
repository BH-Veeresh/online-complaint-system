import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FilePlus2,
  Upload,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  X,
  Landmark,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import apiClient, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function SubmitComplaintPage() {
  const { user } = useAuth();
  const { t, tr, tCategory, tPanchayatName, tPlace } = useLanguage();
  const navigate = useNavigate();

  const [panchayats, setPanchayats] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    panchayatId: user?.panchayatId ? String(user.panchayatId) : '',
    categoryId: '',
    title: '',
    description: '',
    villageName: user?.villageName || '',
    locationDetails: '',
  });
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdComplaint, setCreatedComplaint] = useState(null);

  useEffect(() => {
    Promise.all([
      apiClient.get('/public/panchayats'),
      apiClient.get('/public/categories'),
    ])
      .then(([gpRes, catRes]) => {
        setPanchayats(gpRes.data);
        setCategories(catRes.data);
      })
      .catch(() => setError('Unable to load Gram Panchayat offices or categories.'));
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const selectedPanchayat = panchayats.find((p) => String(p.id) === String(form.panchayatId));

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) {
      setPhoto(null);
      setPreviewUrl('');
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(tr('Invalid file format. Only JPG, JPEG, PNG, and WEBP photographs are allowed.', 'ಅಮಾನ್ಯ ಫೈಲ್ ಸ್ವರೂಪ. JPG, JPEG, PNG ಮತ್ತು WEBP ಫೋಟೋಗಳಿಗೆ ಮಾತ್ರ ಅನುಮತಿ ಇದೆ.'));
      e.target.value = '';
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(tr('Photograph size must not exceed 5 MB.', 'ಫೋಟೋ ಗಾತ್ರ 5 MB ಗಿಂತ ಹೆಚ್ಚಿರಬಾರದು.'));
      e.target.value = '';
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhoto(null);
    setPreviewUrl('');
  };

  const validate = () => {
    if (!form.panchayatId) return tr('Please select the Gram Panchayat office.', 'ದಯವಿಟ್ಟು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
    if (!form.categoryId) return tr('Please select a complaint category.', 'ದಯವಿಟ್ಟು ದೂರಿನ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
    if (form.title.trim().length < 5) return tr('Complaint title must be at least 5 characters.', 'ದೂರಿನ ಶೀರ್ಷಿಕೆ ಕನಿಷ್ಠ 5 ಅಕ್ಷರಗಳಿರಬೇಕು.');
    if (form.description.trim().length < 15) return tr('Please enter a detailed description (at least 15 characters).', 'ದಯವಿಟ್ಟು ವಿವರವಾದ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 15 ಅಕ್ಷರಗಳು).');
    if (form.villageName.trim().length < 2) return tr('Village name is required.', 'ಗ್ರಾಮದ ಹೆಸರು ಅಗತ್ಯವಿದೆ.');
    if (form.locationDetails.trim().length < 3) return tr('Location details are required.', 'ಸ್ಥಳದ ವಿವರಗಳು ಅಗತ್ಯವಿದೆ.');
    if (!photo) return tr('Please upload a supporting photograph of the issue before submitting.', 'ಸಲ್ಲಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಸಮಸ್ಯೆಯ ಪೋಷಕ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.');
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const payload = new FormData();
    payload.append('panchayatId', form.panchayatId);
    payload.append('categoryId', form.categoryId);
    payload.append('title', form.title.trim());
    payload.append('description', form.description.trim());
    payload.append('villageName', form.villageName.trim());
    payload.append('locationDetails', form.locationDetails.trim());
    if (photo) {
      payload.append('photo', photo);
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post('/citizen/complaints', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCreatedComplaint(res.data);
    } catch (err) {
      setError(getErrorMessage(err, tr('Failed to submit complaint. Please review your entries.', 'ದೂರು ಸಲ್ಲಿಸಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <Link
          to="/citizen/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {tr('Back to Dashboard', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ')}
        </Link>

        {createdComplaint ? (
          <div className="gov-card mt-6 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              {tr('Complaint Submitted Successfully', 'ದೂರು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ')}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {tr('Your grievance has been raised specifically under', 'ನಿಮ್ಮ ದೂರನ್ನು ನಿರ್ದಿಷ್ಟವಾಗಿ ಈ ಕಚೇರಿ ಅಡಿಯಲ್ಲಿ ದಾಖಲಿಸಲಾಗಿದೆ:')}{' '}
              <span className="font-semibold text-slate-900">
                {tPanchayatName(createdComplaint.panchayatName)} ({createdComplaint.panchayatCode})
              </span>
              .
            </p>

            <div className="mt-6 inline-block rounded-xl border border-blue-200 bg-blue-50 px-6 py-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                {tr('Generated Unique Complaint ID', 'ರಚಿಸಲಾದ ವಿಶಿಷ್ಟ ದೂರು ಸಂಖ್ಯೆ')}
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-blue-950">
                {createdComplaint.complaintCode}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate(`/citizen/complaints/${createdComplaint.complaintCode}`)}
                className="btn-primary"
              >
                {tr('Track This Complaint', 'ಈ ದೂರನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ')}
              </button>
              <Link to="/citizen/dashboard" className="btn-secondary">
                {tr('Return to Dashboard', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="gov-card mt-6 p-6 sm:p-8">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
                <FilePlus2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">{t('submitNewComplaint')}</h1>
                <p className="text-sm text-slate-500">
                  {tr(
                    'Select your Gram Panchayat office, category, location, and supporting photograph',
                    'ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ, ವರ್ಗ, ಸ್ಥಳ ಮತ್ತು ಪೋಷಕ ಫೋಟೋವನ್ನು ಆಯ್ಕೆಮಾಡಿ'
                  )}
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="panchayatId" className="gov-label">
                  {tr('Select Gram Panchayat Office *', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ *')}
                </label>
                <select
                  id="panchayatId"
                  name="panchayatId"
                  required
                  value={form.panchayatId}
                  onChange={handleChange}
                  className="gov-input"
                >
                  <option value="">
                    {tr('-- Select Gram Panchayat Office (with Unique ID) --', '-- ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ (ವಿಶಿಷ್ಟ ಸಂಖ್ಯೆಯೊಂದಿಗೆ) --')}
                  </option>
                  {panchayats.map((gp) => (
                    <option key={gp.id} value={gp.id}>
                      {tPanchayatName(gp.name)} ({gp.officeCode}) — {tPlace(gp.taluk)}, {tPlace(gp.district)}
                    </option>
                  ))}
                </select>
                {selectedPanchayat && (
                  <div className="mt-2 flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-blue-900">
                    <Landmark className="h-4 w-4 text-blue-700 shrink-0" />
                    <span>
                      {tr('Office ID:', 'ಕಚೇರಿ ಸಂಖ್ಯೆ:')} <strong className="font-mono">{selectedPanchayat.officeCode}</strong> •{' '}
                      {selectedPanchayat.address}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="categoryId" className="gov-label">
                  {tr('Complaint Category *', 'ದೂರು ವರ್ಗ *')}
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  required
                  value={form.categoryId}
                  onChange={handleChange}
                  className="gov-input"
                >
                  <option value="">
                    {tr('-- Select a complaint category --', '-- ದೂರು ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ --')}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {tCategory(cat.name)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="title" className="gov-label">
                  {tr('Complaint Title *', 'ದೂರಿನ ಶೀರ್ಷಿಕೆ *')}
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  maxLength={180}
                  value={form.title}
                  onChange={handleChange}
                  placeholder={tr(
                    'Brief summary (e.g., Broken drinking water pipe near Ward 2)',
                    'ಸಂಕ್ಷಿಪ್ತ ಸಾರಾಂಶ (ಉದಾ., ವಾರ್ಡ್ 2 ಬಳಿ ಕುಡಿಯುವ ನೀರಿನ ಪೈಪ್ ಒಡೆದಿದೆ)'
                  )}
                  className="gov-input"
                />
              </div>

              <div>
                <label htmlFor="description" className="gov-label">
                  {tr('Detailed Complaint Description *', 'ದೂರಿನ ವಿವರವಾದ ಮಾಹಿತಿ *')}
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  required
                  value={form.description}
                  onChange={handleChange}
                  placeholder={tr(
                    'Explain the issue, how long it has persisted, and any immediate impact on residents...',
                    'ಸಮಸ್ಯೆಯ ವಿವರ, ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ ಮತ್ತು ನಿವಾಸಿಗಳ ಮೇಲಿನ ಪರಿಣಾಮವನ್ನು ವಿವರಿಸಿ...'
                  )}
                  className="gov-input"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="villageName" className="gov-label">
                    {tr('Village Name *', 'ಗ್ರಾಮದ ಹೆಸರು *')}
                  </label>
                  <input
                    id="villageName"
                    name="villageName"
                    type="text"
                    required
                    value={form.villageName}
                    onChange={handleChange}
                    placeholder={tr('e.g., Rampura', 'ಉದಾ., ರಾಮಪುರ')}
                    className="gov-input"
                  />
                </div>
                <div>
                  <label htmlFor="locationDetails" className="gov-label">
                    {tr('Specific Location / Landmark *', 'ನಿರ್ದಿಷ್ಟ ಸ್ಥಳ / ಗುರುತು *')}
                  </label>
                  <input
                    id="locationDetails"
                    name="locationDetails"
                    type="text"
                    required
                    value={form.locationDetails}
                    onChange={handleChange}
                    placeholder={tr('e.g., Near Primary School, Ward 2', 'ಉದಾ., ಪ್ರಾಥಮಿಕ ಶಾಲೆ ಹತ್ತಿರ, ವಾರ್ಡ್ 2')}
                    className="gov-input"
                  />
                </div>
              </div>

              <div>
                <label className="gov-label">
                  {tr(
                    'Supporting Photograph * (Required, JPG/PNG/WEBP up to 5 MB)',
                    'ಪೋಷಕ ಫೋಟೋ * (ಕಡ್ಡಾಯ, JPG/PNG/WEBP 5 MB ವರೆಗೆ)'
                  )}
                </label>
                {!previewUrl ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-blue-500 hover:bg-blue-50/40 transition">
                    <Upload className="h-6 w-6 text-blue-700" />
                    <span className="mt-2 text-sm font-medium text-slate-700">
                      {tr('Click to upload a photo of the issue', 'ಸಮಸ್ಯೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ')}
                    </span>
                    <span className="mt-1 text-xs text-slate-500">
                      {tr('JPG, JPEG, PNG or WEBP (Max 5 MB)', 'JPG, JPEG, PNG ಅಥವಾ WEBP (ಗರಿಷ್ಠ 5 MB)')}
                    </span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-900"
                    >
                      <X className="h-3.5 w-3.5" />
                      {tr('Remove', 'ತೆಗೆದುಹಾಕಿ')}
                    </button>
                    <img
                      src={previewUrl}
                      alt={tr('Complaint preview', 'ದೂರು ಫೋಟೋ ಪೂರ್ವವೀಕ್ಷಣೆ')}
                      className="max-h-56 w-full rounded-lg object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
                <Link to="/citizen/dashboard" className="btn-secondary">
                  {t('cancel')}
                </Link>
                <button type="submit" disabled={submitting} className="btn-primary px-6">
                  {submitting
                    ? tr('Submitting...', 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...')
                    : tr('Submit Complaint', 'ದೂರು ಸಲ್ಲಿಸಿ')}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
