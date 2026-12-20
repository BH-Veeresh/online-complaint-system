import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, AlertCircle, ShieldAlert, ArrowRight, LogOut } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function CitizenRegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromSubmit = searchParams.get('from') === 'submit';
  const { user, login, logout } = useAuth();
  const { t, tr, tPanchayatName, tPlace } = useLanguage();
  const [panchayats, setPanchayats] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    email: '',
    password: '',
    panchayatId: '',
    villageName: '',
    address: '',
  });
  const [duplicateFlags, setDuplicateFlags] = useState({ emailExists: false, mobileExists: false });
  const [duplicateMsg, setDuplicateMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiClient
      .get('/public/panchayats')
      .then((res) => setPanchayats(res.data))
      .catch(() => {});
  }, []);

  // Live check to detect already-registered email or mobile number
  useEffect(() => {
    const email = form.email.trim();
    const mobile = form.mobileNumber.trim();
    if (!email.includes('@') && !/^[6-9]\d{9}$/.test(mobile)) {
      setDuplicateFlags({ emailExists: false, mobileExists: false });
      setDuplicateMsg('');
      return undefined;
    }

    const timer = setTimeout(() => {
      apiClient
        .get('/public/check-citizen', {
          params: {
            email: email.includes('@') ? email : '',
            mobileNumber: /^[6-9]\d{9}$/.test(mobile) ? mobile : '',
          },
        })
        .then((res) => {
          const { emailExists, mobileExists } = res.data;
          setDuplicateFlags({ emailExists: Boolean(emailExists), mobileExists: Boolean(mobileExists) });
          if (emailExists && mobileExists) {
            setDuplicateMsg(
              tr(
                'This email and mobile number are already registered. Please go to Citizen Login.',
                'ಈ ಇಮೇಲ್ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ನೋಂದಾಯಿತವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಾಗರಿಕ ಲಾಗಿನ್‌ಗೆ ಹೋಗಿ.'
              )
            );
          } else if (emailExists) {
            setDuplicateMsg(
              tr(
                `Email "${email}" is already registered. Please go to Citizen Login.`,
                `"${email}" ಇಮೇಲ್ ಈಗಾಗಲೇ ನೋಂದಾಯಿತವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಾಗರಿಕ ಲಾಗಿನ್‌ಗೆ ಹೋಗಿ.`
              )
            );
          } else if (mobileExists) {
            setDuplicateMsg(
              tr(
                `Mobile number "${mobile}" is already registered. Please go to Citizen Login.`,
                `"${mobile}" ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ನೋಂದಾಯಿತವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಾಗರಿಕ ಲಾಗಿನ್‌ಗೆ ಹೋಗಿ.`
              )
            );
          } else {
            setDuplicateMsg('');
          }
        })
        .catch(() => {});
    }, 200);

    return () => clearTimeout(timer);
  }, [form.email, form.mobileNumber]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (duplicateMsg) return duplicateMsg;
    if (form.fullName.trim().length < 2) return tr('Please enter your full name.', 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
    if (!/^[6-9]\d{9}$/.test(form.mobileNumber.trim())) {
      return tr('Please enter a valid 10-digit Indian mobile number.', 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return tr('Please enter a valid email address.', 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.');
    }
    if (form.password.length < 6) return tr('Password must be at least 6 characters long.', 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು.');
    if (!form.panchayatId) return tr('Please select your Gram Panchayat office.', 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
    if (form.villageName.trim().length < 2) return tr('Please enter your village name.', 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಗ್ರಾಮದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
    if (form.address.trim().length < 5) return tr('Please enter your full residential address.', 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ವಸತಿ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.');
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
      const res = await apiClient.post('/auth/citizen/register', {
        ...form,
        panchayatId: Number(form.panchayatId),
      });
      login(res.data);
      navigate(fromSubmit ? '/citizen/submit' : '/citizen/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, tr('Registration failed. Please verify your details.', 'ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="gov-card w-full max-w-xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{t('citizenRegister')}</h1>
              <p className="text-sm text-slate-500">
                {tr('Create your Gram Panchayat grievance portal account', 'ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ದೂರು ಪೋರ್ಟಲ್ ಖಾತೆಯನ್ನು ರಚಿಸಿ')}
              </p>
            </div>
          </div>

          {user?.role === 'CITIZEN' ? (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-blue-950">
                  {tr('Already Registered & Signed In', 'ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ')}
                </h2>
                <p className="mt-1 text-sm text-blue-900">
                  {tr('You are already signed in as', 'ನೀವು ಈಗಾಗಲೇ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ:')} <strong>{user.fullName}</strong> ({user.email}).
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to={fromSubmit ? '/citizen/submit' : '/citizen/dashboard'}
                  className="btn-primary"
                >
                  {fromSubmit ? tr('Continue to Submit Complaint', 'ದೂರು ಸಲ್ಲಿಸಲು ಮುಂದುವರಿಯಿರಿ') : tr('Go to Citizen Dashboard', 'ನಾಗರಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={logout} className="btn-secondary">
                  <LogOut className="h-4 w-4" />
                  {tr('Sign Out to Register Different Citizen', 'ಬೇರೆ ನಾಗರಿಕರನ್ನು ನೋಂದಾಯಿಸಲು ಸೈನ್ ಔಟ್ ಮಾಡಿ')}
                </button>
              </div>
            </div>
          ) : (
            <>
              {fromSubmit && (
                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                  <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 text-blue-700" />
                  <div>
                    <span className="font-semibold">{tr('Registration Required:', 'ನೋಂದಣಿ ಕಡ್ಡಾಯ:')}</span>{' '}
                    {tr('You must register as a citizen before raising a complaint. Already have an account?', 'ದೂರು ಸಲ್ಲಿಸುವ ಮೊದಲು ನೀವು ನಾಗರಿಕರಾಗಿ ನೋಂದಾಯಿಸಿಕೊಳ್ಳಬೇಕು. ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?')}{' '}
                    <Link to="/citizen/login?from=submit" className="font-semibold underline">
                      {tr('Sign in here', 'ಇಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ')}
                    </Link>
                    .
                  </div>
                </div>
              )}

              {duplicateMsg && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
                    <span>{duplicateMsg}</span>
                  </div>
                  <Link
                    to={fromSubmit ? '/citizen/login?from=submit' : '/citizen/login'}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    {tr('Go to Login', 'ಲಾಗಿನ್‌ಗೆ ಹೋಗಿ')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {error && error !== duplicateMsg && (
                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
                <div>
                  <label htmlFor="fullName" className="gov-label">{tr('Full Name *', 'ಪೂರ್ಣ ಹೆಸರು *')}</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder={tr('e.g., Ramesh Kumar', 'ಉದಾ., ರಮೇಶ್ ಕುಮಾರ್')}
                    className="gov-input"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="mobileNumber" className="gov-label">{tr('Mobile Number *', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *')}</label>
                    <input
                      id="mobileNumber"
                      name="mobileNumber"
                      type="tel"
                      required
                      maxLength={10}
                      value={form.mobileNumber}
                      onChange={handleChange}
                      placeholder={tr('10-digit mobile number', '10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ')}
                      className={`gov-input ${duplicateFlags.mobileExists ? 'border-rose-400' : ''}`}
                    />
                    {duplicateFlags.mobileExists && (
                      <p className="mt-1 text-xs font-medium text-rose-700">
                        {tr('Already existed: mobile number is already registered.', 'ಈಗಾಗಲೇ ಇದೆ: ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ನೋಂದಾಯಿತವಾಗಿದೆ.')}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="email" className="gov-label">{tr('Email Address *', 'ಇಮೇಲ್ ವಿಳಾಸ *')}</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="off"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="citizen@example.com"
                      className={`gov-input ${duplicateFlags.emailExists ? 'border-rose-400' : ''}`}
                    />
                    {duplicateFlags.emailExists && (
                      <p className="mt-1 text-xs font-medium text-rose-700">
                        {tr('Already existed: email is already registered.', 'ಈಗಾಗಲೇ ಇದೆ: ಇಮೇಲ್ ಈಗಾಗಲೇ ನೋಂದಾಯಿತವಾಗಿದೆ.')}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="panchayatId" className="gov-label">{tr('Gram Panchayat Office *', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ *')}</label>
                  <select
                    id="panchayatId"
                    name="panchayatId"
                    required
                    value={form.panchayatId}
                    onChange={handleChange}
                    className="gov-input"
                  >
                    <option value="">{tr('-- Select your Gram Panchayat Office --', '-- ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಆಯ್ಕೆಮಾಡಿ --')}</option>
                    {panchayats.map((gp) => (
                      <option key={gp.id} value={gp.id}>
                        {tPanchayatName(gp.name)} ({gp.officeCode}) — {tPlace(gp.taluk)}, {tPlace(gp.district)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="villageName" className="gov-label">{tr('Village Name *', 'ಗ್ರಾಮದ ಹೆಸರು *')}</label>
                    <input
                      id="villageName"
                      name="villageName"
                      type="text"
                      required
                      value={form.villageName}
                      onChange={handleChange}
                      placeholder={tr('e.g., Rampura', 'ಉದಾ., ರಾಂಪುರ')}
                      className="gov-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="password" className="gov-label">{tr('Password *', 'ಪಾಸ್‌ವರ್ಡ್ *')}</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={handleChange}
                      placeholder={tr('Minimum 6 characters', 'ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು')}
                      className="gov-input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="address" className="gov-label">{tr('Residential Address *', 'ವಾಸಸ್ಥಳ ವಿಳಾಸ *')}</label>
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    required
                    value={form.address}
                    onChange={handleChange}
                    placeholder={tr('House No., Street, Ward / Landmark', 'ಮನೆ ಸಂಖ್ಯೆ, ಬೀದಿ, ವಾರ್ಡ್ / ಗುರುತು')}
                    className="gov-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || Boolean(duplicateMsg)}
                  className="btn-primary w-full py-3 disabled:opacity-50"
                >
                  {loading ? tr('Creating Account...', 'ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...') : tr('Register & Continue', 'ನೋಂದಾಯಿಸಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ')}
                </button>
              </form>
            </>
          )}

          <p className="mt-5 text-center text-sm text-slate-600">
            {tr('Already registered?', 'ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ್ದೀರಾ?')}{' '}
            <Link
              to={fromSubmit ? '/citizen/login?from=submit' : '/citizen/login'}
              className="font-semibold text-blue-700 hover:underline"
            >
              {tr('Sign in here', 'ಇಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ')}
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
