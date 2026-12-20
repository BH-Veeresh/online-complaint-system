import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, ArrowRight, Award, Landmark } from 'lucide-react';
import apiClient from '../api/client';
import { RankingWidgetSkeleton } from './SkeletonLoaders';
import { useLanguage } from '../context/LanguageContext';

export function getPerformanceTier(pct, total, lang = 'en') {
  const kn = lang === 'kn';
  if (total === 0) {
    return { label: kn ? 'ದೂರುಗಳಿಲ್ಲ' : 'No Cases Yet', badge: 'bg-slate-100 text-slate-600 border-slate-200', bar: 'bg-slate-400' };
  }
  if (pct >= 75) {
    return { label: kn ? 'ಉತ್ತಮ ಕಾರ್ಯಕ್ಷಮತೆ' : 'Top Performer', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-600' };
  }
  if (pct >= 50) {
    return { label: kn ? 'ಉತ್ತಮ ಪ್ರಗತಿ' : 'Good Progress', badge: 'bg-blue-50 text-blue-700 border-blue-200', bar: 'bg-blue-600' };
  }
  return { label: kn ? 'ಗಮನ ಅಗತ್ಯ' : 'Needs Attention', badge: 'bg-amber-50 text-amber-800 border-amber-200', bar: 'bg-amber-500' };
}

export default function PanchayatRankingWidget({
  limit = 5,
  highlightPanchayatId = null,
  title,
  subtitle,
}) {
  const { lang, tr, tPanchayatName, tPlace } = useLanguage();
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  const heading = title || tr('Gram Panchayat Office Performance Rankings', 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳ ಕಾರ್ಯಕ್ಷಮತೆ ಶ್ರೇಯಾಂಕ');
  const sub = subtitle || tr(
    'Live ranking calculated from total complaints submitted vs. resolved percentage',
    'ಸಲ್ಲಿಸಿದ ಒಟ್ಟು ದೂರುಗಳು ಮತ್ತು ಪರಿಹಾರದ ಶೇಕಡಾವಾರು ಆಧಾರದ ನೇರ ಶ್ರೇಯಾಂಕ'
  );

  useEffect(() => {
    let active = true;
    apiClient
      .get('/public/panchayats/rankings')
      .then((res) => {
        if (active) setRankings(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = limit ? rankings.slice(0, limit) : rankings;
  const myOffice = highlightPanchayatId
    ? rankings.find((r) => Number(r.id) === Number(highlightPanchayatId))
    : null;

  return (
    <div className="gov-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 bg-slate-50/70">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{heading}</h2>
            <p className="text-xs text-slate-500">{sub}</p>
          </div>
        </div>
        <Link
          to="/rankings"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
        >
          {tr('View Full Leaderboard', 'ಪೂರ್ಣ ಶ್ರೇಯಾಂಕ ಪಟ್ಟಿ ನೋಡಿ')}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {myOffice && (
        <div className="border-b border-blue-100 bg-blue-50/60 px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-blue-950">
            <Landmark className="h-4 w-4 text-blue-700" />
            <span>
              {tr('Your Registered Office:', 'ನಿಮ್ಮ ನೋಂದಾಯಿತ ಕಚೇರಿ:')}{' '}
              <strong>{tPanchayatName(myOffice.name)}</strong>{' '}
              <span className="font-mono text-blue-700">({myOffice.officeCode})</span>
            </span>
          </div>
          <div className="font-semibold text-blue-900">
            {tr('Rank', 'ಶ್ರೇಯಾಂಕ')} #{myOffice.rank} • {myOffice.resolutionPercentage}%{' '}
            {tr('Solved', 'ಪರಿಹರಿಸಲಾಗಿದೆ')} ({myOffice.resolvedComplaints}/{myOffice.totalComplaints})
          </div>
        </div>
      )}

      {loading ? (
        <RankingWidgetSkeleton rows={limit || 5} />
      ) : (
        <div className="divide-y divide-slate-200">
          {visible.map((office) => {
            const tier = getPerformanceTier(office.resolutionPercentage, office.totalComplaints, lang);
            const isHighlighted = highlightPanchayatId && Number(office.id) === Number(highlightPanchayatId);
            return (
              <div
                key={office.id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                  isHighlighted ? 'bg-blue-50/40' : 'bg-white'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      office.rank === 1
                        ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-300'
                        : office.rank === 2
                        ? 'bg-slate-200 text-slate-800'
                        : office.rank === 3
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    #{office.rank}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 text-sm truncate">
                        {tPanchayatName(office.name)}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                        {office.officeCode}
                      </span>
                      {office.rank === 1 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                          <Award className="h-3.5 w-3.5" /> {tr('Best Performing', 'ಅತ್ಯುತ್ತಮ ಕಚೇರಿ')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {tPlace(office.taluk)}, {tPlace(office.district)} • {office.resolvedComplaints}{' '}
                      {tr('of', '/')} {office.totalComplaints}{' '}
                      {tr('complaints solved', 'ದೂರುಗಳು ಪರಿಹಾರ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:w-64 shrink-0">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-900">
                        {office.resolutionPercentage}% {tr('Solved', 'ಪರಿಹಾರ')}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tier.badge}`}>
                        {tier.label}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${tier.bar}`}
                        style={{ width: `${Math.max(office.resolutionPercentage, office.totalComplaints > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
