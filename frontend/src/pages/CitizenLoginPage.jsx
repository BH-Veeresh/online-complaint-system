import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, AlertCircle, Eye, EyeOff, ArrowRight, LogOut } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function CitizenLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromSubmit = searchParams.get('from') === 'submit';
  const { user, login, logout } = useAuth();
  const { t, tr } = useLanguage();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your email/mobile number and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/auth/citizen/login', {
        identifier: identifier.trim(),
        password: password.trim(),
      });
      login(res.data);
      navigate(fromSubmit ? '/citizen/submit' : '/citizen/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid credentials. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="gov-card w-full max-w-md p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <LogIn className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{t('citizenLogin')}</h1>
              <p className="text-sm text-slate-500">
                {tr('Access your complaints and submit new grievances', 'ನಿಮ್ಮ ದೂರುಗಳನ್ನು ನೋಡಿ ಮತ್ತು ಹೊಸ ದೂರುಗಳನ್ನು ಸಲ್ಲಿಸಿ')}
              </p>
            </div>
          </div>

          {user?.role === 'CITIZEN' ? (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-blue-950">{tr('Already Signed In', 'ಈಗಾಗಲೇ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ')}</h2>
                <p className="mt-1 text-sm text-blue-900">
                  {tr('You are already logged in as', 'ನೀವು ಈಗಾಗಲೇ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ:')} <strong>{user.fullName}</strong> ({user.email}).
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <Link
                  to={fromSubmit ? '/citizen/submit' : '/citizen/dashboard'}
                  className="btn-primary w-full"
                >
                  {fromSubmit
                    ? tr('Continue to Submit Complaint', 'ದೂರು ಸಲ್ಲಿಸಲು ಮುಂದುವರಿಯಿರಿ')
                    : tr('Go to Citizen Dashboard', 'ನಾಗರಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={logout} className="btn-secondary w-full">
                  <LogOut className="h-4 w-4" />
                  {tr('Sign Out to Switch Account', 'ಬೇರೆ ಖಾತೆಗೆ ಬದಲಾಯಿಸಲು ಸೈನ್ ಔಟ್ ಮಾಡಿ')}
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
                  <label htmlFor="identifier" className="gov-label">
                    {tr('Email Address or Mobile Number *', 'ಇಮೇಲ್ ವಿಳಾಸ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *')}
                  </label>
                  <input
                    id="identifier"
                    type="text"
                    autoComplete="off"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={tr('email@example.com or 9876543210', 'email@example.com ಅಥವಾ 9876543210')}
                    className="gov-input"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="gov-label">{tr('Password *', 'ಪಾಸ್‌ವರ್ಡ್ *')}</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={tr('Enter your password', 'ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ')}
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

                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  {loading ? tr('Signing in...', 'ಸೈನ್ ಇನ್ ಆಗುತ್ತಿದೆ...') : tr('Sign In as Citizen', 'ನಾಗರಿಕರಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ')}
                </button>
              </form>
            </>
          )}

          <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
            <Link to="/citizen/register" className="font-semibold text-blue-700 hover:underline">
              {tr('New citizen? Register', 'ಹೊಸ ನಾಗರಿಕರೇ? ನೋಂದಾಯಿಸಿ')}
            </Link>
            <Link to="/admin/login" className="text-slate-500 hover:text-slate-800">
              {tr('Official Login →', 'ಅಧಿಕಾರಿ ಲಾಗಿನ್ →')}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
