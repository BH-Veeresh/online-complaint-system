import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Search, Award, CheckCircle2, Clock, FilePlus2, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { RankingsPageSkeleton } from '../components/SkeletonLoaders';
import { getPerformanceTier } from '../components/PanchayatRankingWidget';
import apiClient, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function PanchayatRankingsPage() {
  const { user } = useAuth();
  const { lang, tr, tPanchayatName, tPlace } = useLanguage();
  const [rankings, setRankings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/public/panchayats/rankings')
      .then((res) => setRankings(res.data))
      .catch((err) => setError(getErrorMessage(err, tr('Unable to load Gram Panchayat rankings.', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಶ್ರೇಯಾಂಕಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'))))
      .finally(() => setLoading(false));
  }, []);

  const filtered = rankings.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      tPanchayatName(r.name).toLowerCase().includes(q) ||
      r.officeCode.toLowerCase().includes(q) ||
      (r.taluk || '').toLowerCase().includes(q) ||
      tPlace(r.taluk).toLowerCase().includes(q) ||
      (r.district || '').toLowerCase().includes(q) ||
      tPlace(r.district).toLowerCase().includes(q)
    );
  });

  const topThree = rankings.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Trophy className="h-4 w-4 text-amber-600" />
              {tr('Public Performance Transparency', 'ಸಾರ್ವಜನಿಕ ಕಾರ್ಯಕ್ಷಮತೆ ಪಾರದರ್ಶಕತೆ')}
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
              {tr('Gram Panchayat Office Performance Rankings', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ ಕಾರ್ಯಕ್ಷಮತೆ ಶ್ರೇಯಾಂಕ')}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {tr(
                'Live leaderboard ranked by percentage of citizen complaints resolved out of total complaints submitted.',
                'ಸಲ್ಲಿಸಿದ ಒಟ್ಟು ದೂರುಗಳಲ್ಲಿ ಪರಿಹರಿಸಲಾದ ದೂರುಗಳ ಶೇಕಡಾವಾರು ಪ್ರಮಾಣದ ಆಧಾರದ ನೇರ ಶ್ರೇಯಾಂಕ ಪಟ್ಟಿ.'
              )}
            </p>
          </div>
          <Link
            to={user?.role === 'CITIZEN' ? '/citizen/submit' : '/citizen/register?from=submit'}
            className="btn-primary"
          >
            <FilePlus2 className="h-4 w-4" />
            {tr('Submit Complaint', 'ದೂರು ಸಲ್ಲಿಸಿ')}
          </Link>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <RankingsPageSkeleton />
        ) : (
          <>
            {/* Top 3 Performing Offices */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {topThree.map((office) => {
                const medalStyles =
                  office.rank === 1
                    ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-white'
                    : office.rank === 2
                    ? 'border-slate-300 bg-gradient-to-br from-slate-50 to-white'
                    : 'border-orange-200 bg-gradient-to-br from-orange-50/70 to-white';
                return (
                  <div key={office.id} className={`gov-card p-6 border-2 ${medalStyles}`}>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                        <Award className="h-3.5 w-3.5 text-amber-300" />
                        {tr('Rank', 'ಶ್ರೇಯಾಂಕ')} #{office.rank}
                      </span>
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded">
                        {office.officeCode}
                      </span>
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-slate-900">{tPanchayatName(office.name)}</h2>
                    <p className="text-xs text-slate-500">
                      {tPlace(office.taluk)}, {tPlace(office.district)}
                    </p>

                    <div className="mt-5 flex items-baseline justify-between">
                      <div>
                        <span className="text-3xl font-bold text-emerald-700">
                          {office.resolutionPercentage}%
                        </span>
                        <span className="ml-1.5 text-xs font-medium text-slate-500">
                          {tr('Resolved', 'ಪರಿಹರಿಸಲಾಗಿದೆ')}
                        </span>
                      </div>
                      <div className="text-right text-xs text-slate-600">
                        <div>
                          <strong>{office.resolvedComplaints}</strong> / {office.totalComplaints}{' '}
                          {tr('Solved', 'ಪರಿಹಾರ')}
                        </div>
                        <div>
                          {office.pendingComplaints} {tr('Pending', 'ಬಾಕಿ')}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${office.resolutionPercentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Search & Full Leaderboard Table */}
            <div className="gov-card overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {tr('All Gram Panchayat Offices', 'ಎಲ್ಲಾ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳು')} ({filtered.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    {tr('Formula: (Complaints Solved ÷ Complaints Given) × 100', 'ಸೂತ್ರ: (ಪರಿಹರಿಸಿದ ದೂರುಗಳು ÷ ಸಲ್ಲಿಸಿದ ದೂರುಗಳು) × 100')}
                  </p>
                </div>
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={tr('Search office name, ID, or taluk...', 'ಕಚೇರಿ ಹೆಸರು, ಐಡಿ ಅಥವಾ ತಾಲ್ಲೂಕು ಹುಡುಕಿ...')}
                    className="gov-input pl-9 !py-2 text-xs"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3.5">{tr('Rank', 'ಶ್ರೇಯಾಂಕ')}</th>
                      <th className="px-6 py-3.5">{tr('Office ID', 'ಕಚೇರಿ ಐಡಿ')}</th>
                      <th className="px-6 py-3.5">{tr('Gram Panchayat Office', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿ')}</th>
                      <th className="px-6 py-3.5 text-center">{tr('Complaints Given', 'ಸಲ್ಲಿಸಿದ ದೂರುಗಳು')}</th>
                      <th className="px-6 py-3.5 text-center">{tr('Complaints Solved', 'ಪರಿಹರಿಸಿದ ದೂರುಗಳು')}</th>
                      <th className="px-6 py-3.5 text-center">{tr('Pending', 'ಬಾಕಿ')}</th>
                      <th className="px-6 py-3.5">{tr('Resolution %', 'ಪರಿಹಾರ %')}</th>
                      <th className="px-6 py-3.5">{tr('Performance', 'ಕಾರ್ಯಕ್ಷಮತೆ')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {filtered.map((office) => {
                      const tier = getPerformanceTier(office.resolutionPercentage, office.totalComplaints, lang);
                      const isMyOffice =
                        user?.panchayatId && Number(user.panchayatId) === Number(office.id);
                      return (
                        <tr
                          key={office.id}
                          className={isMyOffice ? 'bg-blue-50/50' : 'hover:bg-slate-50 transition'}
                        >
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                                office.rank === 1
                                  ? 'bg-amber-100 text-amber-800'
                                  : office.rank === 2
                                  ? 'bg-slate-200 text-slate-800'
                                  : office.rank === 3
                                  ? 'bg-orange-100 text-orange-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              #{office.rank}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-blue-700">
                            {office.officeCode}
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900">
                              {tPanchayatName(office.name)}{' '}
                              {isMyOffice && (
                                <span className="ml-1.5 rounded bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                                  {tr('Your Office', 'ನಿಮ್ಮ ಕಚೇರಿ')}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500">
                              {tPlace(office.taluk)}, {tPlace(office.district)}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-center font-semibold text-slate-800">
                            {office.totalComplaints}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-center">
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {office.resolvedComplaints}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-center">
                            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                              <Clock className="h-3.5 w-3.5" />
                              {office.pendingComplaints}
                            </span>
                          </td>
                          <td className="px-6 py-4 min-w-[170px]">
                            <div className="flex items-center gap-2.5">
                              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${tier.bar}`}
                                  style={{
                                    width: `${Math.max(
                                      office.resolutionPercentage,
                                      office.totalComplaints > 0 ? 4 : 0
                                    )}%`,
                                  }}
                                />
                              </div>
                              <span className="font-bold text-slate-900 text-xs w-12 text-right">
                                {office.resolutionPercentage}%
                              </span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tier.badge}`}
                            >
                              {tier.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
