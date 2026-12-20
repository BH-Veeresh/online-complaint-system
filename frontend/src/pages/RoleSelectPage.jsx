import { Link } from 'react-router-dom';
import { UserCheck, Shield, ArrowRight, UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';

export default function RoleSelectPage() {
  const { t, lang } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            {lang === 'kn' ? 'ಪೋರ್ಟಲ್ ಪ್ರವೇಶ' : 'Portal Access'}
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
            {lang === 'kn' ? 'ನಿಮ್ಮ ಬಳಕೆದಾರ ಪಾತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ' : 'Select Your User Role'}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {lang === 'kn'
              ? 'ಗ್ರಾಮದ ನಾಗರಿಕರಾಗಿ ಅಥವಾ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಅಧಿಕಾರಿಯಾಗಿ ಲಾಗಿನ್ ಆಗಲು ಆಯ್ಕೆಮಾಡಿ.'
              : 'Choose whether you are logging in as a Village Citizen or as a Gram Panchayat Official.'}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="gov-card p-7 flex flex-col justify-between hover:border-blue-300 transition">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
                <UserCheck className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-slate-900">{t('citizenPortal')}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {lang === 'kn'
                  ? 'ನಾಗರಿಕ ಖಾತೆ ನೋಂದಾಯಿಸಿ, ಫೋಟೋ ಸಹಿತ ದೂರು ಸಲ್ಲಿಸಿ, ನೇರ ಸ್ಥಿತಿಗತಿ ಮತ್ತು ಸೂಚನೆಗಳನ್ನು ನೋಡಿ.'
                  : 'Register a citizen account, submit new civic complaints with supporting photos, track live status updates, and submit feedback after resolution.'}
              </p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link to="/citizen/login" className="btn-primary flex-1">
                {t('citizenLogin')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/citizen/register" className="btn-secondary flex-1">
                <UserPlus className="h-4 w-4" />
                {t('btnRegister')}
              </Link>
            </div>
          </div>

          <div className="gov-card p-7 flex flex-col justify-between hover:border-blue-300 transition">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Shield className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-slate-900">{t('adminPortal')}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {lang === 'kn'
                  ? 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಅಭಿವೃದ್ಧಿ ಅಧಿಕಾರಿಗಳು ದೂರುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಇಲಾಖೆ ನಿಯೋಜಿಸಿ ಮತ್ತು ಪರಿಹಾರದ ಫೋಟೋ ಸಹಿತ ಮುಕ್ತಾಯಗೊಳಿಸಬಹುದು.'
                  : 'Authorized Panchayat Development Officers (PDOs) and officials can verify complaints, assign departments, forward to field officers, resolve issues, and generate reports.'}
              </p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link to="/admin/login" className="btn-primary flex-1 bg-slate-900 hover:bg-slate-800">
                {t('adminLogin')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/admin/register" className="btn-secondary flex-1">
                <UserPlus className="h-4 w-4" />
                {lang === 'kn' ? 'ಕಚೇರಿ ನೋಂದಣಿ' : 'Register Office'}
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
