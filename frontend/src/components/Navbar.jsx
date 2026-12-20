import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Search,
  PlusCircle,
  Trophy,
  Languages,
  Bell,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import apiClient from '../api/client';
import { formatDateTime } from '../utils/formatters';
import karnatakaEmblem from '../assets/karnataka-emblem.jpg';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, toggleLang, t, tNotificationTitle, tNotificationMessage } = useLanguage();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = () => {
    if (user?.role !== 'CITIZEN') return;
    apiClient
      .get('/citizen/notifications')
      .then((res) => {
        setNotifications(res.data?.notifications || []);
        setUnreadCount(res.data?.unreadCount || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (user?.role !== 'CITIZEN') {
      setNotifications([]);
      setUnreadCount(0);
      return undefined;
    }
    loadNotifications();
    const timer = setInterval(loadNotifications, 20000);
    return () => clearInterval(timer);
  }, [user?.id, user?.role]);

  const handleMarkRead = async (item) => {
    if (!item.read) {
      try {
        await apiClient.put(`/citizen/notifications/${item.id}/read`);
        loadNotifications();
      } catch {
        // Ignore silent read update failure
      }
    }
    setNotifOpen(false);
    navigate(`/citizen/complaints/${item.complaintCode}`);
  };

  const handleMarkAllRead = async () => {
    try {
      await apiClient.put('/citizen/notifications/read-all');
      loadNotifications();
    } catch {
      // Ignore silent failure
    }
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Top civic strip */}
      <div className="bg-civic-900 text-slate-200 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <span>{t('topStrip')}</span>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-slate-300">{t('helpline')}</span>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/40 bg-blue-800/60 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-blue-700 transition"
              title="Switch language / ಭಾಷೆ ಬದಲಿಸಿ"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang === 'en' ? 'ಕನ್ನಡ' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <img
            src={karnatakaEmblem}
            alt="Government of Karnataka Emblem"
            className="h-11 w-11 rounded-full object-cover bg-white border border-amber-200 shadow-sm shrink-0"
          />
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900 leading-tight">
              {t('portalTitle')}
            </div>
            <div className="text-xs font-medium text-slate-500">{t('portalSub')}</div>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600">
          <a href="/#home" className="hover:text-blue-700 transition">{t('navHome')}</a>
          <a href="/#about" className="hover:text-blue-700 transition">{t('navAbout')}</a>
          <a href="/#services" className="hover:text-blue-700 transition">{t('navServices')}</a>
          <a href="/#how-it-works" className="hover:text-blue-700 transition">{t('navHowItWorks')}</a>
          <NavLink
            to="/rankings"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 hover:text-blue-700 transition ${
                isActive ? 'text-blue-700 font-semibold' : ''
              }`
            }
          >
            <Trophy className="h-4 w-4 text-amber-600" />
            {t('navRankings')}
          </NavLink>
          <NavLink
            to="/track"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 hover:text-blue-700 transition ${
                isActive ? 'text-blue-700 font-semibold' : ''
              }`
            }
          >
            <Search className="h-4 w-4" />
            {t('navTrack')}
          </NavLink>
        </nav>

        {/* Auth Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {user?.role === 'CITIZEN' && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
                aria-label="Notifications"
                title={t('notificationsTitle')}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 bg-slate-50">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      {t('notificationsTitle')} ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        {t('markAllRead')}
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-slate-500">
                        {t('noNotifications')}
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleMarkRead(n)}
                          className={`w-full text-left px-4 py-3 hover:bg-blue-50/50 transition ${
                            !n.read ? 'bg-blue-50/70' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">{tNotificationTitle(n)}</span>
                            {!n.read && <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />}
                          </div>
                          <p className="mt-1 text-xs text-slate-700 leading-relaxed">{tNotificationMessage(n)}</p>
                          <span className="mt-1 block text-[10px] text-slate-400">
                            {formatDateTime(n.createdAt)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {!user ? (
            <>
              <Link to="/select-role" className="btn-secondary !py-2">
                {t('btnLogin')}
              </Link>
              <Link to="/citizen/register" className="btn-primary !py-2">
                {t('btnRegister')}
              </Link>
            </>
          ) : user.role === 'CITIZEN' ? (
            <>
              <Link to="/citizen/submit" className="btn-secondary !py-2">
                <PlusCircle className="h-4 w-4 text-blue-700" />
                {t('btnSubmitComplaint')}
              </Link>
              <Link to="/citizen/dashboard" className="btn-primary !py-2">
                <LayoutDashboard className="h-4 w-4" />
                {t('btnDashboard')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
                {t('btnLogout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/admin/dashboard" className="btn-primary !py-2">
                <LayoutDashboard className="h-4 w-4" />
                {t('btnAdminConsole')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
              >
                <LogOut className="h-4 w-4" />
                {t('btnLogout')}
              </button>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
            <a href="/#home" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-50">
              {t('navHome')}
            </a>
            <a href="/#about" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-50">
              {t('navAbout')}
            </a>
            <a href="/#services" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-50">
              {t('navServices')}
            </a>
            <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-50">
              {t('navHowItWorks')}
            </a>
            <Link to="/rankings" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-amber-700 hover:bg-amber-50">
              {t('navRankings')}
            </Link>
            <Link to="/track" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-blue-700 hover:bg-blue-50">
              {t('navTrack')}
            </Link>
          </div>
          <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
            {!user ? (
              <>
                <Link to="/select-role" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                  {t('btnLogin')}
                </Link>
                <Link to="/citizen/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                  {t('citizenRegister')}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={user.role === 'ADMIN' ? '/admin/dashboard' : '/citizen/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  {t('btnDashboard')}
                </Link>
                {user.role === 'CITIZEN' && (
                  <Link
                    to="/citizen/submit"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary w-full"
                  >
                    {t('btnSubmitComplaint')}
                  </Link>
                )}
                <button type="button" onClick={handleLogout} className="btn-secondary w-full text-rose-600">
                  {t('btnLogout')}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
