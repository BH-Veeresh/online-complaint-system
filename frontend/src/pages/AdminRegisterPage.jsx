import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldPlus, AlertCircle, Landmark, Eye, EyeOff, ArrowRight, LogOut } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getNextOfficeNumber } from '../utils/formatters';

export default function AdminRegisterPage() {
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const { t, tr, tPanchayatName } = useLanguage();
  const [panchayats, setPanchayats] = useState([]);
  const [officeMode, setOfficeMode] = useState('new');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [checks, setChecks] = useState({
    usernameExists: false,
    emailExists: false,
    mobileExists: false,
    officeHasAdmin: false,
    officeAddressExists: false,
  });
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    designation: '',
    mobileNumber: '',
    username: '',
    email: '',
    password: '',
    panchayatId: '',
    officeNumber: '106',
    officeName: '',
    taluk: '',
    district: '',
    officeAddress: '',
  });

  useEffect(() => {
    apiClient
      .get('/public/panchayats')
      .then((res) => {
        setPanchayats(res.data);
        setForm((prev) => ({
          ...prev,
          officeNumber: getNextOfficeNumber(res.data),
        }));
      })
      .catch(() => {});
  }, []);

  // Live duplicate checks across all Gram Panchayat offices and admins
  useEffect(() => {
    const username = form.username.trim();
    const email = form.email.trim();
    const mobile = form.mobileNumber.trim();
    const officeAddress = officeMode === 'new' ? form.officeAddress.trim() : '';
    const panchayatId = officeMode === 'existing' ? form.panchayatId : '';

    if (
      username.length < 3 &&
      !email.includes('@') &&
      !/^[6-9]\d{9}$/.test(mobile) &&
      !panchayatId &&
      officeAddress.length < 5
    ) {
      setChecks({
        usernameExists: false,
        emailExists: false,
        mobileExists: false,
        officeHasAdmin: false,
        officeAddressExists: false,
      });
      return undefined;
    }

    const timer = setTimeout(() => {
      apiClient
        .get('/public/check-admin', {
          params: {
            username: username.length >= 3 ? username : '',
            email: email.includes('@') ? email : '',
            mobileNumber: /^[6-9]\d{9}$/.test(mobile) ? mobile : '',
            panchayatId: panchayatId || '',
            officeAddress: officeAddress.length >= 5 ? officeAddress : '',
          },
        })
        .then((res) => {
          setChecks({
            usernameExists: Boolean(res.data.usernameExists),
            emailExists: Boolean(res.data.emailExists),
            mobileExists: Boolean(res.data.mobileExists),
            officeHasAdmin: Boolean(res.data.officeHasAdmin),
            officeAddressExists: Boolean(res.data.officeAddressExists),
          });
        })
        .catch(() => {});
    }, 180);

    return () => clearTimeout(timer);
  }, [form.username, form.email, form.mobileNumber, form.panchayatId, form.officeAddress, officeMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'officeNumber' ? value.replace(/\D/g, '') : value,
    }));
  };

  // Live duplicate checks against existing Gram Panchayat offices
  const cleanOfficeNumber = form.officeNumber.replace(/\D/g, '');
  const trimmedCode = cleanOfficeNumber ? `GP-OFF-${cleanOfficeNumber}` : '';
  const trimmedOfficeName = form.officeName.trim().toLowerCase();
  const existingByCode =
    officeMode === 'new' && trimmedCode
      ? panchayats.find((gp) => gp.officeCode.toUpperCase() === trimmedCode)
      : null;
  const existingByName =
    officeMode === 'new' && trimmedOfficeName
      ? panchayats.find((gp) => gp.name.trim().toLowerCase() === trimmedOfficeName)
      : null;
  const selectedExistingOffice =
    officeMode === 'existing' && form.panchayatId
      ? panchayats.find((gp) => String(gp.id) === String(form.panchayatId))
      : null;

  const hasOfficeAdminConflict =
    officeMode === 'existing' && (checks.officeHasAdmin || Boolean(selectedExistingOffice?.hasAdmin));

  const hasAnyDuplicate =
    checks.usernameExists ||
    checks.emailExists ||
    checks.mobileExists ||
    hasOfficeAdminConflict ||
    Boolean(existingByCode) ||
    Boolean(existingByName) ||
    (officeMode === 'new' && checks.officeAddressExists);

  const duplicateBannerMsg = hasOfficeAdminConflict
    ? tr(
        `Already existed: ${selectedExistingOffice?.name || 'This Gram Panchayat office'} already has a registered admin login (only one login allowed per office).`,
        `ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ: ${selectedExistingOffice?.name || 'ಈ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ'} ಈಗಾಗಲೇ ನೋಂದಾಯಿತ ಆಡಳಿತ ಲಾಗಿನ್ ಹೊಂದಿದೆ (ಪ್ರತಿ ಕಚೇರಿಗೆ ಒಂದು ಲಾಗಿನ್ ಮಾತ್ರ ಅನುಮತಿ ಇದೆ).`
      )
    : checks.usernameExists || checks.emailExists
    ? tr(
        'Already existed: This admin account is already registered for a Gram Panchayat office. Please go to Admin Login.',
        'ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ: ಈ ಅಧಿಕಾರಿ ಖಾತೆಯು ಈಗಾಗಲೇ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿತವಾಗಿದೆ. ದಯವಿಟ್ಟು ಅಧಿಕಾರಿ ಲಾಗಿನ್‌ಗೆ ಹೋಗಿ.'
      )
    : '';

  const validate = () => {
    if (checks.mobileExists) {
      return tr(
        'This mobile number already exists for another Gram Panchayat office.',
        'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯು ಈಗಾಗಲೇ ಬೇರೊಂದು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ.'
      );
    }
    if (checks.emailExists) {
      return tr(
        'This official email already exists for another Gram Panchayat office.',
        'ಈ ಅಧಿಕೃತ ಇಮೇಲ್ ಈಗಾಗಲೇ ಬೇರೊಂದು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ.'
      );
    }
    if (checks.usernameExists) {
      return tr(
        'This admin username already exists for another Gram Panchayat office.',
        'ಈ ಅಧಿಕಾರಿ ಬಳಕೆದಾರ ಹೆಸರು ಈಗಾಗಲೇ ಬೇರೊಂದು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ.'
      );
    }
    if (hasOfficeAdminConflict) {
      return tr(
        'Only one login account is allowed per Gram Panchayat office. This office already has an admin login.',
        'ಪ್ರತಿ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗೆ ಒಂದು ಲಾಗಿನ್ ಖಾತೆಗೆ ಮಾತ್ರ ಅನುಮತಿ ಇದೆ. ಈ ಕಚೇರಿಯಲ್ಲಿ ಈಗಾಗಲೇ ಆಡಳಿತ ಲಾಗಿನ್ ಇದೆ.'
      );
    }
    if (form.fullName.trim().length < 2) return tr('Please enter the official full name.', 'ದಯವಿಟ್ಟು ಅಧಿಕಾರಿಯ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
    if (form.designation.trim().length < 2) return tr('Please enter the official designation.', 'ದಯವಿಟ್ಟು ಅಧಿಕಾರಿಯ ಹುದ್ದೆಯನ್ನು ನಮೂದಿಸಿ.');
    if (!/^[6-9]\d{9}$/.test(form.mobileNumber.trim())) {
      return tr('Please enter a valid 10-digit Indian mobile number.', 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.');
    }
    if (form.username.trim().length < 3) return tr('Username must be at least 3 characters.', 'ಬಳಕೆದಾರ ಹೆಸರು ಕನಿಷ್ಠ 3 ಅಕ್ಷರಗಳಿರಬೇಕು.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return tr('Please enter a valid official email address.', 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಅಧಿಕೃತ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.');
    }
    if (form.password.trim().length < 6) return tr('Password must be at least 6 characters long.', 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳಿರಬೇಕು.');

    if (officeMode === 'existing') {
      if (!form.panchayatId) return tr('Please select your Gram Panchayat office.', 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
    } else {
      if (!cleanOfficeNumber) return tr('Please enter the Unique Office ID number (e.g., 106).', 'ದಯವಿಟ್ಟು ವಿಶಿಷ್ಟ ಕಚೇರಿ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಉದಾ., 106).');
      if (existingByCode) {
        return tr(
          `Office ID "${existingByCode.officeCode}" already exists (${existingByCode.name}).`,
          `ಕಚೇರಿ ಐಡಿ "${existingByCode.officeCode}" ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ (${existingByCode.name}).`
        );
      }
      if (form.officeName.trim().length < 3) return tr('Please enter the Gram Panchayat office name.', 'ದಯವಿಟ್ಟು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
      if (existingByName) {
        return tr(
          `Gram Panchayat "${existingByName.name}" already exists (${existingByName.officeCode}).`,
          `ಗ್ರಾಮ ಪಂಚಾಯಿತಿ "${existingByName.name}" ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ (${existingByName.officeCode}).`
        );
      }
      if (!form.taluk.trim() || !form.district.trim()) {
        return tr('Please enter both Taluk and District.', 'ದಯವಿಟ್ಟು ತಾಲ್ಲೂಕು ಮತ್ತು ಜಿಲ್ಲೆ ಎರಡನ್ನೂ ನಮೂದಿಸಿ.');
      }
      if (form.officeAddress.trim().length < 5) return tr('Please enter the Gram Panchayat office address.', 'ದಯವಿಟ್ಟು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.');
      if (checks.officeAddressExists) {
        return tr(
          'This office address already exists for another Gram Panchayat office.',
          'ಈ ಕಚೇರಿ ವಿಳಾಸವು ಈಗಾಗಲೇ ಬೇರೊಂದು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ.'
        );
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        designation: form.designation.trim(),
        mobileNumber: form.mobileNumber.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password.trim(),
        officeMode,
        ...(officeMode === 'existing'
          ? { panchayatId: Number(form.panchayatId) }
          : {
              officeCode: trimmedCode,
              officeName: form.officeName.trim(),
              taluk: form.taluk.trim(),
              district: form.district.trim(),
              officeAddress: form.officeAddress.trim(),
            }),
      };

      const res = await apiClient.post('/auth/admin/register', payload);
      login(res.data);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, tr('Admin registration failed. Please check your entries.', 'ಅಧಿಕಾರಿ ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="gov-card w-full max-w-2xl p-6 sm:p-8 border-t-4 border-t-civic-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-900 text-white">
              <ShieldPlus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{t('adminRegister')}</h1>
              <p className="text-sm text-slate-500">
                {tr('One official login account per Gram Panchayat office', 'ಪ್ರತಿ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗೆ ಒಂದು ಅಧಿಕೃತ ಲಾಗಿನ್ ಖಾತೆ ಮಾತ್ರ')}
              </p>
            </div>
          </div>

          {user?.role === 'ADMIN' ? (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-blue-950">
                  {tr('Already Signed In as Admin', 'ಈಗಾಗಲೇ ಅಧಿಕಾರಿಯಾಗಿ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ')}
                </h2>
                <p className="mt-1 text-sm text-blue-900">
                  {tr('You are currently logged in as', 'ನೀವು ಪ್ರಸ್ತುತ ಲಾಗಿನ್ ಆಗಿರುವುದು:')} <strong>{user.fullName}</strong> (
                  {tPanchayatName(user.panchayatName)} — <span className="font-mono">{user.panchayatCode}</span>).
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/admin/dashboard" className="btn-primary">
                  {tr('Go to Admin Dashboard', 'ಆಡಳಿತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={logout} className="btn-secondary">
                  <LogOut className="h-4 w-4" />
                  {tr('Sign Out to Register Another Office', 'ಬೇರೆ ಕಚೇರಿಯನ್ನು ನೋಂದಾಯಿಸಲು ಸೈನ್ ಔಟ್ ಮಾಡಿ')}
                </button>
              </div>
            </div>
          ) : (
            <>
              {duplicateBannerMsg && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
                    <span>{duplicateBannerMsg}</span>
                  </div>
                  <Link
                    to="/admin/login"
                    className="inline-flex items-center gap-1 rounded-lg bg-civic-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {tr('Go to Admin Login', 'ಅಧಿಕಾರಿ ಲಾಗಿನ್‌ಗೆ ಹೋಗಿ')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {error && (
                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-5">
                {/* Official Details */}
                <div className="space-y-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {tr('Official Account Details', 'ಅಧಿಕಾರಿ ಖಾತೆಯ ವಿವರಗಳು')}
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="admin-reg-fullname" className="gov-label">{tr('Full Name *', 'ಪೂರ್ಣ ಹೆಸರು *')}</label>
                      <input
                        id="admin-reg-fullname"
                        name="fullName"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder={tr('e.g., Kavitha Rao', 'ಉದಾ., ಕವಿತಾ ರಾವ್')}
                        className="gov-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="admin-reg-designation" className="gov-label">{tr('Designation *', 'ಹುದ್ದೆ *')}</label>
                      <input
                        id="admin-reg-designation"
                        name="designation"
                        type="text"
                        required
                        value={form.designation}
                        onChange={handleChange}
                        placeholder={tr('e.g., Panchayat Development Officer (PDO)', 'ಉದಾ., ಪಂಚಾಯಿತಿ ಅಭಿವೃದ್ಧಿ ಅಧಿಕಾರಿ (PDO)')}
                        className="gov-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="admin-reg-mobile" className="gov-label">{tr('Mobile Number *', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *')}</label>
                      <input
                        id="admin-reg-mobile"
                        name="mobileNumber"
                        type="tel"
                        maxLength={10}
                        required
                        value={form.mobileNumber}
                        onChange={handleChange}
                        placeholder={tr('10-digit mobile number', '10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ')}
                        className={`gov-input ${checks.mobileExists ? 'border-rose-400' : ''}`}
                      />
                      {checks.mobileExists && (
                        <p className="mt-1 text-xs font-medium text-rose-700">
                          {tr('Already existed: this mobile number is registered for another Gram Panchayat office.', 'ಈಗಾಗಲೇ ಇದೆ: ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬೇರೊಂದು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿತವಾಗಿದೆ.')}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="admin-reg-email" className="gov-label">{tr('Official Email *', 'ಅಧಿಕೃತ ಇಮೇಲ್ *')}</label>
                      <input
                        id="admin-reg-email"
                        name="email"
                        type="email"
                        autoComplete="off"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="official@gp.gov.in"
                        className={`gov-input ${checks.emailExists ? 'border-rose-400' : ''}`}
                      />
                      {checks.emailExists && (
                        <p className="mt-1 text-xs font-medium text-rose-700">
                          {tr('Already existed: this official email is registered for another Gram Panchayat office.', 'ಈಗಾಗಲೇ ಇದೆ: ಈ ಅಧಿಕೃತ ಇಮೇಲ್ ಬೇರೊಂದು ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿತವಾಗಿದೆ.')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="admin-reg-username" className="gov-label">{tr('Admin Username *', 'ಅಧಿಕಾರಿ ಬಳಕೆದಾರ ಹೆಸರು *')}</label>
                      <input
                        id="admin-reg-username"
                        name="username"
                        type="text"
                        autoComplete="off"
                        required
                        value={form.username}
                        onChange={handleChange}
                        placeholder={tr('Choose a unique username', 'ವಿಶಿಷ್ಟ ಬಳಕೆದಾರ ಹೆಸರು ಆಯ್ಕೆಮಾಡಿ')}
                        className={`gov-input ${checks.usernameExists ? 'border-rose-400' : ''}`}
                      />
                      {checks.usernameExists && (
                        <p className="mt-1 text-xs font-medium text-rose-700">
                          {tr('Already existed: this username is registered for another Gram Panchayat office.', 'ಈಗಾಗಲೇ ಇದೆ: ಈ ಬಳಕೆದಾರ ಹೆಸರು ಬೇರೊಂದು ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿತವಾಗಿದೆ.')}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="admin-reg-password" className="gov-label">{tr('Password *', 'ಪಾಸ್‌ವರ್ಡ್ *')}</label>
                      <div className="relative">
                        <input
                          id="admin-reg-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          minLength={6}
                          value={form.password}
                          onChange={handleChange}
                          placeholder={tr('Minimum 6 characters', 'ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು')}
                          className="gov-input pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Gram Panchayat Office Selection or Creation */}
                <div className="border-t border-slate-200 pt-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Landmark className="h-3.5 w-3.5 text-blue-700" />
                      {tr('Gram Panchayat Office', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ')}
                    </h2>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setOfficeMode('new')}
                        className={`rounded-md px-3 py-1.5 transition ${
                          officeMode === 'new' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                        }`}
                      >
                        {tr('Add New Office', 'ಹೊಸ ಕಚೇರಿ ಸೇರಿಸಿ')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOfficeMode('existing')}
                        className={`rounded-md px-3 py-1.5 transition ${
                          officeMode === 'existing' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                        }`}
                      >
                        {tr('Existing Office', 'ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಕಚೇರಿ')}
                      </button>
                    </div>
                  </div>

                  {officeMode === 'existing' ? (
                    <div>
                      <label htmlFor="admin-reg-panchayat" className="gov-label">
                        {tr('Select Existing Gram Panchayat Office *', 'ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಆಯ್ಕೆಮಾಡಿ *')}
                      </label>
                      <select
                        id="admin-reg-panchayat"
                        name="panchayatId"
                        required
                        value={form.panchayatId}
                        onChange={handleChange}
                        className={`gov-input ${hasOfficeAdminConflict ? 'border-rose-400' : ''}`}
                      >
                        <option value="">{tr('-- Select Gram Panchayat Office --', '-- ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಆಯ್ಕೆಮಾಡಿ --')}</option>
                        {panchayats.map((gp) => (
                          <option key={gp.id} value={gp.id}>
                            {tPanchayatName(gp.name)} ({gp.officeCode}) {gp.hasAdmin ? (tr('— Login Already Exists', '— ಲಾಗಿನ್ ಈಗಾಗಲೇ ಇದೆ')) : ''}
                          </option>
                        ))}
                      </select>
                      {hasOfficeAdminConflict && (
                        <p className="mt-1.5 text-xs font-medium text-rose-700">
                          {tr(
                            `Already existed: ${selectedExistingOffice?.name} (${selectedExistingOffice?.officeCode}) already has an admin login. Only one login account is allowed per Gram Panchayat office.`,
                            `ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ: ${tPanchayatName(selectedExistingOffice?.name)} (${selectedExistingOffice?.officeCode}) ಈಗಾಗಲೇ ಆಡಳಿತ ಲಾಗಿನ್ ಹೊಂದಿದೆ. ಪ್ರತಿ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗೆ ಒಂದು ಲಾಗಿನ್ ಖಾತೆಗೆ ಮಾತ್ರ ಅನುಮತಿ ಇದೆ.`
                          )}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label htmlFor="officeNumber" className="text-sm font-medium text-slate-700">
                              {tr('Unique Office ID *', 'ವಿಶಿಷ್ಟ ಕಚೇರಿ ಐಡಿ *')}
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
                              id="officeNumber"
                              name="officeNumber"
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={6}
                              required
                              value={form.officeNumber}
                              onChange={handleChange}
                              placeholder="106"
                              className="w-full px-3 py-2.5 font-mono text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                            />
                          </div>
                          {existingByCode && (
                            <p className="mt-1.5 text-xs font-medium text-rose-700">
                              {tr(
                                `Already existed: ${existingByCode.name} (${existingByCode.officeCode}). Choose another number.`,
                                `ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ: ${existingByCode.name} (${existingByCode.officeCode}). ಬೇರೆ ಸಂಖ್ಯೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.`
                              )}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="officeName" className="gov-label">{tr('Gram Panchayat Name *', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಹೆಸರು *')}</label>
                          <input
                            id="officeName"
                            name="officeName"
                            type="text"
                            required
                            value={form.officeName}
                            onChange={handleChange}
                            placeholder={tr('e.g., Nelamangala Gram Panchayat', 'ಉದಾ., ನೆಲಮಂಗಲ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ')}
                            className={`gov-input ${
                              existingByName ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''
                            }`}
                          />
                          {existingByName && (
                            <p className="mt-1.5 text-xs font-medium text-rose-700">
                              {tr(
                                `Already existed: registered under ${existingByName.officeCode}. Only one login is allowed per office.`,
                                `ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ: ${existingByName.officeCode} ಅಡಿಯಲ್ಲಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ. ಪ್ರತಿ ಕಚೇರಿಗೆ ಒಂದು ಲಾಗಿನ್ ಮಾತ್ರ ಅನುಮತಿ ಇದೆ.`
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="taluk" className="gov-label">{tr('Taluk *', 'ತಾಲ್ಲೂಕು *')}</label>
                          <input
                            id="taluk"
                            name="taluk"
                            type="text"
                            required
                            value={form.taluk}
                            onChange={handleChange}
                            placeholder={tr('e.g., Nelamangala', 'ಉದಾ., ನೆಲಮಂಗಲ')}
                            className="gov-input"
                          />
                        </div>
                        <div>
                          <label htmlFor="district" className="gov-label">{tr('District *', 'ಜಿಲ್ಲೆ *')}</label>
                          <input
                            id="district"
                            name="district"
                            type="text"
                            required
                            value={form.district}
                            onChange={handleChange}
                            placeholder={tr('e.g., Bengaluru Rural', 'ಉದಾ., ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ')}
                            className="gov-input"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="officeAddress" className="gov-label">{tr('Office Address *', 'ಕಚೇರಿ ವಿಳಾಸ *')}</label>
                        <input
                          id="officeAddress"
                          name="officeAddress"
                          type="text"
                          required
                          value={form.officeAddress}
                          onChange={handleChange}
                          placeholder={tr('Panchayat Bhavan, Main Road', 'ಪಂಚಾಯಿತಿ ಭವನ, ಮುಖ್ಯ ರಸ್ತೆ')}
                          className={`gov-input ${checks.officeAddressExists ? 'border-rose-400' : ''}`}
                        />
                        {checks.officeAddressExists && (
                          <p className="mt-1 text-xs font-medium text-rose-700">
                            {tr(
                              'Already existed: this office address is registered for another Gram Panchayat office.',
                              'ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ: ಈ ಕಚೇರಿ ವಿಳಾಸವು ಬೇರೊಂದು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿತವಾಗಿದೆ.'
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || hasAnyDuplicate}
                  className="btn-primary w-full py-3 bg-civic-900 hover:bg-slate-800 disabled:opacity-50"
                >
                  {loading
                    ? tr('Registering Office & Admin...', 'ಕಚೇರಿ ಮತ್ತು ಅಧಿಕಾರಿ ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ...')
                    : tr('Register Office & Sign In', 'ಕಚೇರಿ ನೋಂದಾಯಿಸಿ ಮತ್ತು ಸೈನ್ ಇನ್ ಮಾಡಿ')}
                </button>
              </form>
            </>
          )}

          <p className="mt-5 text-center text-sm text-slate-600">
            {tr('Already registered as an official?', 'ಈಗಾಗಲೇ ಅಧಿಕಾರಿಯಾಗಿ ನೋಂದಾಯಿಸಿದ್ದೀರಾ?')}{' '}
            <Link to="/admin/login" className="font-semibold text-blue-700 hover:underline">
              {tr('Sign in here', 'ಇಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ')}
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
