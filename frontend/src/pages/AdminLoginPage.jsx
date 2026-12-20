import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, AlertCircle, Landmark, Eye, EyeOff, ArrowRight, LogOut } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const { t, tr, tPanchayatName } = useLanguage();
  const [panchayats, setPanchayats] = useState([]);
  const [panchayatId, setPanchayatId] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiClient
      .get('/public/panchayats')
      .then((res) => setPanchayats(res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!panchayatId) {
      setError('Please select your Gram Panchayat office.');
      return;
    }
    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your admin username/email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/auth/admin/login', {
        panchayatId: Number(panchayatId),
        identifier: identifier.trim(),
        password: password.trim(),
      });
      login(res.data);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid official credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="gov-card w-full max-w-md p-6 sm:p-8 border-t-4 border-t-civic-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-900 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{t('adminLogin')}</h1>
              <p className="text-sm text-slate-500">
                {tr('Select your Gram Panchayat office to sign in', 'ಸೈನ್ ಇನ್ ಮಾಡಲು ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ')}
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
                  {tr('You are already logged in as', 'ನೀವು ಈಗಾಗಲೇ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ:')} <strong>{user.fullName}</strong> ({tPanchayatName(user.panchayatName)}{' '}
                  — <span className="font-mono">{user.panchayatCode}</span>).
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <Link to="/admin/dashboard" className="btn-primary w-full bg-civic-900 hover:bg-slate-800">
                  {tr('Go to Admin Dashboard', 'ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={logout} className="btn-secondary w-full">
                  <LogOut className="h-4 w-4" />
                  {tr('Sign Out to Switch Official Account', 'ಬೇರೆ ಖಾತೆಗೆ ಬದಲಾಯಿಸಲು ಸೈನ್ ಔಟ್ ಮಾಡಿ')}
                </button>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
                <div>
                  <label htmlFor="admin-panchayat" className="gov-label flex items-center gap-1.5">
                    <Landmark className="h-3.5 w-3.5 text-slate-500" />
                    {tr('Gram Panchayat Office *', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ *')}
                  </label>
                  <select
                    id="admin-panchayat"
                    required
                    value={panchayatId}
                    onChange={(e) => setPanchayatId(e.target.value)}
                    className="gov-input"
                  >
                    <option value="">{tr('-- Select Your Gram Panchayat Office --', '-- ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಆಯ್ಕೆಮಾಡಿ --')}</option>
                    {panchayats.map((gp) => (
                      <option key={gp.id} value={gp.id}>
                        {tPanchayatName(gp.name)} ({gp.officeCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-identifier" className="gov-label">
                    {tr('Username or Official Email *', 'ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಅಧಿಕೃತ ಇಮೇಲ್ *')}
                  </label>
                  <input
                    id="admin-identifier"
                    type="text"
                    autoComplete="off"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={tr('e.g., admin.rampura or rampura.admin@gpportal.gov.in', 'ಉದಾ: admin.rampura ಅಥವಾ ಅಧಿಕೃತ ಇಮೇಲ್')}
                    className="gov-input"
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="gov-label">{tr('Password *', 'ಪಾಸ್‌ವರ್ಡ್ *')}</label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={tr('Enter official password', 'ಅಧಿಕಾರಿ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ')}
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

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3 bg-civic-900 hover:bg-slate-800"
                >
                  {loading ? tr('Authenticating...', 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...') : tr('Sign In to Official Console', 'ಅಧಿಕಾರಿ ಪ್ಯಾನೆಲ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ')}
                </button>
              </form>
            </>
          )}

          <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-600">
            <Link to="/admin/register" className="font-semibold text-blue-700 hover:underline">
              {tr('Register New Office / Admin', 'ಹೊಸ ಕಚೇರಿ / ಅಧಿಕಾರಿ ನೋಂದಣಿ')}
            </Link>
            <Link to="/citizen/login" className="text-slate-500 hover:text-slate-800">
              {tr('Citizen Login →', 'ನಾಗರಿಕ ಲಾಗಿನ್ →')}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
