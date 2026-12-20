import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import karnatakaEmblem from '../assets/karnataka-emblem.jpg';

export default function Footer() {
  const { t, tr } = useLanguage();
  return (
    <footer id="contact" className="bg-civic-900 text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3 text-white">
              <img
                src={karnatakaEmblem}
                alt="Government of Karnataka Emblem"
                className="h-11 w-11 rounded-full object-cover bg-white p-0.5 shadow-sm shrink-0"
              />
              <div>
                <div className="font-bold text-base">{t('portalTitle')}</div>
                <div className="text-xs text-slate-400">
                  {tr('Gram Panchayat Grievance Cell', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ದೂರು ವಿಭಾಗ')}
                </div>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              {tr(
                'An official digital platform empowering village residents to report civic issues, track resolution progress transparently, and collaborate with Gram Panchayat officials.',
                'ಗ್ರಾಮ ನಿವಾಸಿಗಳು ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಲು, ಪರಿಹಾರ ಪ್ರಗತಿಯನ್ನು ಪಾರದರ್ಶಕವಾಗಿ ಪರಿಶೀಲಿಸಲು ಮತ್ತು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಅಧಿಕಾರಿಗಳೊಂದಿಗೆ ಸಹಕರಿಸಲು ಅಧಿಕೃತ ಡಿಜಿಟಲ್ ವೇದಿಕೆ.'
              )}
            </p>
            <div className="mt-4 inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3 py-1 text-xs text-emerald-300">
              {tr(
                'Supports English & ಕನ್ನಡ (Kannada) with Live Notifications',
                'ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ ಹಾಗೂ ನೇರ ಸೂಚನೆಗಳನ್ನು ಬೆಂಬಲಿಸುತ್ತದೆ'
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              {tr('Quick Access', 'ತ್ವರಿತ ಸಂಪರ್ಕ')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/citizen/register" className="hover:text-white transition">{t('citizenRegister')}</Link></li>
              <li><Link to="/citizen/login" className="hover:text-white transition">{t('citizenLogin')}</Link></li>
              <li><Link to="/citizen/submit" className="hover:text-white transition">{t('btnSubmitComplaint')}</Link></li>
              <li><Link to="/track" className="hover:text-white transition">{t('navTrack')}</Link></li>
              <li><Link to="/rankings" className="hover:text-white transition">{t('navRankings')}</Link></li>
              <li><Link to="/admin/login" className="hover:text-white transition">{t('adminLogin')}</Link></li>
              <li><Link to="/admin/register" className="hover:text-white transition">{t('adminRegister')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              {tr('Panchayat Office Contact', 'ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಸಂಪರ್ಕ')}
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
                <span>
                  {tr(
                    'Gram Panchayat Bhavan, Main Road, Rampura Taluk Office Campus',
                    'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಭವನ, ಮುಖ್ಯ ರಸ್ತೆ, ರಾಂಪುರ ತಾಲ್ಲೂಕು ಕಚೇರಿ ಆವರಣ'
                  )}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-blue-400 shrink-0" />
                <span>080-2345-1000 / +91 98450 99999</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-blue-400 shrink-0" />
                <span>helpdesk@grampanchayat.gov.in</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-blue-400 shrink-0" />
                <span>{tr('Monday – Saturday, 9:30 AM – 5:30 PM', 'ಸೋಮವಾರ – ಶನಿವಾರ, ಬೆಳಿಗ್ಗೆ 9:30 – ಸಂಜೆ 5:30')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()}{' '}
            {tr(
              'Online Complaint Management System for Gram Panchayat. All rights reserved.',
              'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಆನ್‌ಲೈನ್ ದೂರು ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆ. ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.'
            )}
          </p>
          <p>{tr('Transparent Rural Governance Initiative', 'ಪಾರದರ್ಶಕ ಗ್ರಾಮೀಣ ಆಡಳಿತ ಉಪಕ್ರಮ')}</p>
        </div>
      </div>
    </footer>
  );
}
