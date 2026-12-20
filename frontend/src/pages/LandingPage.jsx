import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  Route,
  Lightbulb,
  Waves,
  Trash2,
  Zap,
  HelpCircle,
  ArrowRight,
  Search,
  ShieldCheck,
  FilePlus2,
  UserCheck,
  CheckCircle2,
  Clock,
  MessageSquareHeart,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PanchayatRankingWidget from '../components/PanchayatRankingWidget';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import panchayatHeroBg from '../assets/panchayat-hero-bg.jpg';
import karnatakaEmblem from '../assets/karnataka-emblem.jpg';

const SERVICES = [
  {
    name: 'Water Supply',
    nameKn: 'ನೀರು ಸರಬರಾಜು',
    desc: 'Report drinking water leaks, irregular supply, borewell faults, and overhead tank maintenance.',
    descKn: 'ಕುಡಿಯುವ ನೀರಿನ ಪೈಪ್ ಸೋರಿಕೆ, ಅಸಮರ್ಪಕ ಪೂರೈಕೆ, ಬೋರ್‌ವೆಲ್ ದೋಷ ಮತ್ತು ಟ್ಯಾಂಕ್ ನಿರ್ವಹಣೆ ಕುರಿತು ದೂರು ನೀಡಿ.',
    icon: Droplets,
    color: 'text-sky-700 bg-sky-50 border-sky-200',
  },
  {
    name: 'Roads and Infrastructure',
    nameKn: 'ರಸ್ತೆಗಳು ಮತ್ತು ಮೂಲಸೌಕರ್ಯ',
    desc: 'Flag damaged village roads, potholes, broken culverts, and public building repairs.',
    descKn: 'ಹಾನಿಗೊಳಗಾದ ಗ್ರಾಮ ರಸ್ತೆಗಳು, ಗುಂಡಿಗಳು ಮತ್ತು ಸಾರ್ವಜನಿಕ ಕಟ್ಟಡ ದುರಸ್ತಿ ಕುರಿತು ತಿಳಿಸಿ.',
    icon: Route,
    color: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    name: 'Street Lights',
    nameKn: 'ಬೀದಿ ದೀಪಗಳು',
    desc: 'Log non-working LED street lights, damaged poles, and unlit village junctions.',
    descKn: 'ಕೆಲಸ ಮಾಡದ ಎಲ್‌ಇಡಿ ಬೀದಿ ದೀಪಗಳು, ಹಾನಿಗೊಳಗಾದ ಕಂಬಗಳು ಮತ್ತು ಕತ್ತಲಾದ ವೃತ್ತಗಳ ಬಗ್ಗೆ ದೂರು ದಾಖಲಿಸಿ.',
    icon: Lightbulb,
    color: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  {
    name: 'Drainage',
    nameKn: 'ಒಳಚರಂಡಿ',
    desc: 'Request cleaning of blocked storm-water drains and mitigation of waterlogging.',
    descKn: 'ಕಟ್ಟಿದ ಮಳೆನೀರು ಚರಂಡಿ ಸ್ವಚ್ಛತೆ ಮತ್ತು ನೀರು ನಿಲ್ಲುವ ಸಮಸ್ಯೆ ನಿವಾರಣೆಗೆ ವಿನಂತಿಸಿ.',
    icon: Waves,
    color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  {
    name: 'Sanitation',
    nameKn: 'ನೈರ್ಮಲ್ಯ',
    desc: 'Escalate solid waste collection delays, public toilet hygiene, and village cleanliness.',
    descKn: 'ಕಸ ಸಂಗ್ರಹಣೆ ವಿಳಂಬ, ಸಾರ್ವಜನಿಕ ಶೌಚಾಲಯ ನೈರ್ಮಲ್ಯ ಮತ್ತು ಗ್ರಾಮ ಸ್ವಚ್ಛತೆ ಕುರಿತು ದೂರು ನೀಡಿ.',
    icon: Trash2,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  {
    name: 'Electricity',
    nameKn: 'ವಿದ್ಯುತ್',
    desc: 'Report Panchayat power line hazards, loose cables, or transformer issues.',
    descKn: 'ಪಂಚಾಯಿತಿ ವಿದ್ಯುತ್ ಮಾರ್ಗದ ಅಪಾಯಗಳು, ಸಡಿಲ ತಂತಿಗಳು ಅಥವಾ ಟ್ರಾನ್ಸ್‌ಫಾರ್ಮರ್ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಿ.',
    icon: Zap,
    color: 'text-orange-700 bg-orange-50 border-orange-200',
  },
  {
    name: 'Other Civic Services',
    nameKn: 'ಇತರೆ ನಾಗರಿಕ ಸೇವೆಗಳು',
    desc: 'Submit any additional Gram Panchayat civic grievance requiring official attention.',
    descKn: 'ಅಧಿಕಾರಿಗಳ ಗಮನಕ್ಕೆ ತರಬೇಕಾದ ಇತರ ಯಾವುದೇ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ದೂರುಗಳನ್ನು ಸಲ್ಲಿಸಿ.',
    icon: HelpCircle,
    color: 'text-slate-700 bg-slate-100 border-slate-200',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Register & Submit',
    titleKn: 'ನೋಂದಣಿ ಮತ್ತು ದೂರು ಸಲ್ಲಿಕೆ',
    desc: 'Citizens register once, pick a category, add location details, and upload photo proof.',
    descKn: 'ನಾಗರಿಕರು ನೋಂದಾಯಿಸಿ, ವಿಭಾಗ, ಸ್ಥಳದ ವಿವರ ಮತ್ತು ಫೋಟೋ ಪುರಾವೆಯೊಂದಿಗೆ ದೂರು ಸಲ್ಲಿಸುತ್ತಾರೆ.',
    icon: FilePlus2,
  },
  {
    step: '02',
    title: 'Auto Complaint ID',
    titleKn: 'ಸ್ವಯಂಚಾಲಿತ ದೂರು ಸಂಖ್ಯೆ',
    desc: 'The portal instantly generates a unique Complaint ID (e.g., GP-2026-0005) for transparent tracking.',
    descKn: 'ಪಾರದರ್ಶಕ ಟ್ರ್ಯಾಕಿಂಗ್‌ಗಾಗಿ ತಕ್ಷಣವೇ ವಿಶಿಷ್ಟ ದೂರು ಸಂಖ್ಯೆ (ಉದಾ., GP-2026-0005) ರಚಿಸಲಾಗುತ್ತದೆ.',
    icon: Clock,
  },
  {
    step: '03',
    title: 'Verify & Assign',
    titleKn: 'ಪರಿಶೀಲನೆ ಮತ್ತು ನಿಯೋಜನೆ',
    desc: 'Panchayat officials accept the complaint, notify the citizen, and forward to the field officer.',
    descKn: 'ಪಂಚಾಯಿತಿ ಅಧಿಕಾರಿಗಳು ದೂರನ್ನು ಅಂಗೀಕರಿಸಿ ನಾಗರಿಕರಿಗೆ ಸೂಚನೆ ಕಳುಹಿಸುತ್ತಾರೆ ಮತ್ತು ಅಧಿಕಾರಿಗೆ ನಿಯೋಜಿಸುತ್ತಾರೆ.',
    icon: UserCheck,
  },
  {
    step: '04',
    title: 'Resolve & Feedback',
    titleKn: 'ಪರಿಹಾರ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ',
    desc: 'Resolved photo proof is uploaded upon completion, and citizens submit a rating and feedback.',
    descKn: 'ಕೆಲಸ ಪೂರ್ಣಗೊಂಡ ನಂತರ ಪರಿಹಾರದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ನಾಗರಿಕರು ರೇಟಿಂಗ್ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ನೀಡುತ್ತಾರೆ.',
    icon: MessageSquareHeart,
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const [liveStats, setLiveStats] = useState(null);
  const submitTarget = user?.role === 'CITIZEN' ? '/citizen/submit' : '/citizen/register?from=submit';

  useEffect(() => {
    apiClient
      .get('/public/stats')
      .then((res) => setLiveStats(res.data))
      .catch(() => setLiveStats(null));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Home / Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden bg-slate-950 text-white bg-cover bg-center"
        style={{ backgroundImage: `url(${panchayatHeroBg})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/75 to-slate-950/65" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-slate-900/75 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-100 backdrop-blur-sm">
                <img
                  src={karnatakaEmblem}
                  alt="Government of Karnataka Emblem"
                  className="h-5 w-5 rounded-full object-cover bg-white shrink-0"
                />
                <ShieldCheck className="h-4 w-4 text-amber-300" />
                {t('heroBadge')}
              </div>
              <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl leading-tight drop-shadow-sm">
                {t('heroTitle')}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-100 leading-relaxed max-w-2xl drop-shadow-sm">
                {t('heroDesc')}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={submitTarget}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-900 shadow-md hover:bg-blue-50 transition"
                >
                  {t('btnSubmitComplaint')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-slate-900/60 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm hover:bg-slate-900/80 transition"
                >
                  <Search className="h-4 w-4" />
                  {t('navTrack')}
                </Link>
                <Link
                  to="/rankings"
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-300/40 bg-amber-500/25 px-5 py-3 text-sm font-semibold text-amber-100 backdrop-blur-sm hover:bg-amber-500/35 transition"
                >
                  {t('btnOfficeRankings')}
                </Link>
                <Link
                  to="/select-role"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-slate-900/45 px-5 py-3 text-sm font-medium text-slate-100 backdrop-blur-sm hover:bg-slate-900/70 transition"
                >
                  {t('btnLoginRegister')}
                </Link>
              </div>
            </div>

            {/* Live Database-Driven Snapshot Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-xl">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">{t('snapshotTitle')}</h2>
                    <p className="text-xs text-blue-200">{t('snapshotSub')}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-200">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {t('snapshotActive')}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-white/10 p-4">
                    <div className="text-xs text-blue-200">{t('statTotalReg')}</div>
                    {liveStats ? (
                      <div className="mt-1 text-2xl font-bold text-white">
                        {liveStats.totalComplaints}
                      </div>
                    ) : (
                      <div className="mt-2 h-7 w-12 animate-pulse rounded bg-white/20" />
                    )}
                  </div>
                  <div className="rounded-xl bg-white/10 p-4">
                    <div className="text-xs text-blue-200">{t('statResolved')}</div>
                    {liveStats ? (
                      <div className="mt-1 text-2xl font-bold text-emerald-300">
                        {liveStats.resolvedComplaints}
                      </div>
                    ) : (
                      <div className="mt-2 h-7 w-12 animate-pulse rounded bg-white/20" />
                    )}
                  </div>
                  <div className="rounded-xl bg-white/10 p-4">
                    <div className="text-xs text-blue-200">{t('statInProgress')}</div>
                    {liveStats ? (
                      <div className="mt-1 text-2xl font-bold text-amber-300">
                        {liveStats.inProgressComplaints}
                      </div>
                    ) : (
                      <div className="mt-2 h-7 w-12 animate-pulse rounded bg-white/20" />
                    )}
                  </div>
                  <div className="rounded-xl bg-white/10 p-4">
                    <div className="text-xs text-blue-200">{t('statPending')}</div>
                    {liveStats ? (
                      <div className="mt-1 text-2xl font-bold text-sky-200">
                        {liveStats.pendingComplaints}
                      </div>
                    ) : (
                      <div className="mt-2 h-7 w-12 animate-pulse rounded bg-white/20" />
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between text-xs text-blue-100 border-t border-white/15 pt-4">
                  <span>{t('selectRolePrompt')}</span>
                  <Link to="/select-role" className="font-semibold text-white underline underline-offset-2">
                    {t('selectRoleBtn')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Gram Panchayat Performance Rankings */}
      <section className="py-12 bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PanchayatRankingWidget limit={5} />
        </div>
      </section>

      {/* About the System */}
      <section id="about" className="py-16 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{t('aboutLabel')}</span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
                {t('aboutTitle')}
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                {lang === 'kn'
                  ? 'ಸಾಂಪ್ರದಾಯಿಕ ಕಾಗದದ ದಾಖಲೆಗಳು ಗ್ರಾಮೀಣ ದೂರು ಪರಿಹಾರವನ್ನು ವಿಳಂಬಗೊಳಿಸುತ್ತವೆ. ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಆನ್‌ಲೈನ್ ದೂರು ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆಯು ಫೋಟೋ ಸಹಿತ ದೂರು ದಾಖಲಾತಿಯಿಂದ ಹಿಡಿದು ಅಧಿಕಾರಿಗಳ ಪರಿಶೀಲನೆ, ಇಲಾಖೆ ನಿಯೋಜನೆ, ಕ್ಷೇತ್ರ ಕ್ರಮ ಮತ್ತು ನಾಗರಿಕರ ಪ್ರತಿಕ್ರಿಯೆಯವರೆಗೂ ಪ್ರತಿಯೊಂದು ಹಂತವನ್ನೂ ಡಿಜಿಟಲೀಕರಿಸುತ್ತದೆ.'
                  : 'Traditional paper registers often delay rural grievance resolution and leave citizens without updates. The Online Complaint Management System for Gram Panchayat digitizes every stage—from photo-backed complaint filing to official verification, department assignment, field action, and citizen satisfaction feedback.'}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-blue-700 shrink-0" />
                  <span>
                    {lang === 'kn'
                      ? 'ಪ್ರತಿ ದೂರಿಗೂ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಶಿಷ್ಟ ದೂರು ಸಂಖ್ಯೆ ರಚನೆಯಾಗುತ್ತದೆ.'
                      : 'Unique Complaint ID generated automatically for every submission.'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-blue-700 shrink-0" />
                  <span>
                    {lang === 'kn'
                      ? 'ನಾಗರಿಕರು ಮತ್ತು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಅಧಿಕಾರಿಗಳಿಗಾಗಿ ಪ್ರತ್ಯೇಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗಳು.'
                      : 'Dedicated dashboards for Citizens and Gram Panchayat Officials.'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-blue-700 shrink-0" />
                  <span>
                    {lang === 'kn'
                      ? 'ಸ್ಥಿತಿ ಬದಲಾವಣೆಗಳು, ಷರಾ ಮತ್ತು ಪರಿಹಾರ ದಿನಾಂಕಗಳ ಸಂಪೂರ್ಣ ದಾಖಲೆ.'
                      : 'Complete audit trail of status transitions, remarks, and resolution dates.'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="gov-card p-5 bg-slate-50">
                <h3 className="font-semibold text-slate-900">{t('citizenPortal')}</h3>
                <p className="mt-2 text-sm text-slate-600">
                  {lang === 'kn'
                    ? 'ನೋಂದಾಯಿಸಿ, ಸ್ಥಳ ಮತ್ತು ಫೋಟೋ ಸಹಿತ ದೂರು ಸಲ್ಲಿಸಿ, ನೇರ ಸ್ಥಿತಿಗತಿ ನೋಡಿ.'
                    : 'Register once, file complaints with location & photo proof, track live remarks, and rate completed work.'}
                </p>
                <Link to="/citizen/login" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
                  {t('citizenLogin')} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="gov-card p-5 bg-slate-50">
                <h3 className="font-semibold text-slate-900">{t('adminPortal')}</h3>
                <p className="mt-2 text-sm text-slate-600">
                  {lang === 'kn'
                    ? 'ದೂರುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಇಲಾಖೆ ಮತ್ತು ಅಧಿಕಾರಿಗೆ ನಿಯೋಜಿಸಿ, ಪರಿಹಾರದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'
                    : 'Verify complaints, assign concerned departments, forward to field officials, resolve cases, and view reports.'}
                </p>
                <Link to="/admin/login" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
                  {lang === 'kn' ? 'ಅಧಿಕಾರಿ ಲಾಗಿನ್' : 'Official Login'} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{t('servicesLabel')}</span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              {t('servicesTitle')}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              {t('servicesSub')}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div key={svc.name} className="gov-card p-5 hover:shadow-md transition">
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${svc.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {lang === 'kn' ? svc.nameKn : svc.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {lang === 'kn' ? svc.descKn : svc.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{t('howItWorksLabel')}</span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">{t('navHowItWorks')}</h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              {t('howItWorksTitle')}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative gov-card p-6 bg-slate-50/70">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-700 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-2xl font-bold text-slate-200">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {lang === 'kn' ? item.titleKn : item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {lang === 'kn' ? item.descKn : item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
