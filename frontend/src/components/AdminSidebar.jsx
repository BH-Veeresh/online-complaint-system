import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Building2,
  BarChart3,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Trophy,
  Languages,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import karnatakaEmblem from '../assets/karnataka-emblem.jpg';

const navItems = [
  { to: '/admin/dashboard', labelKey: 'adminDashNav', icon: LayoutDashboard },
  { to: '/admin/complaints', labelKey: 'adminComplaintsNav', icon: ClipboardList },
  { to: '/admin/panchayats', labelKey: 'adminPanchayatsNav', icon: Trophy },
  { to: '/admin/departments', labelKey: 'adminDepartmentsNav', icon: Building2 },
  { to: '/admin/reports', labelKey: 'adminReportsNav', icon: BarChart3 },
];

export default function AdminSidebar() {
  const { user, logout } = useAuth();
  const { lang, toggleLang, t, tr, tPanchayatName } = useLanguage();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-civic-900 text-slate-200">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <Link to="/admin/dashboard" className="flex items-center gap-3">
          <img
            src={karnatakaEmblem}
            alt={tr('Government of Karnataka Emblem', 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಲಾಂಛನ')}
            className="h-10 w-10 rounded-full object-cover bg-white p-0.5 shadow-sm shrink-0"
          />
          <div>
            <div className="text-sm font-bold text-white leading-tight">
              {tr('GramSeva Admin', 'ಗ್ರಾಮಸೇವಾ ಆಡಳಿತ')}
            </div>
            <div className="text-[11px] text-slate-400">
              {tr('Village Official Portal', 'ಗ್ರಾಮ ಅಧಿಕಾರಿ ಪೋರ್ಟಲ್')}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden rounded-lg p-1 text-slate-400 hover:text-white"
          aria-label={tr('Close sidebar', 'ಪಾರ್ಶ್ವಪಟ್ಟಿ ಮುಚ್ಚಿ')}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-900/40">
        <p className="text-xs uppercase tracking-wider text-slate-400">{tr('Signed in as', 'ಲಾಗಿನ್ ಆದವರು')}</p>
        <p className="mt-0.5 text-sm font-semibold text-white truncate">{user?.fullName}</p>
        <p className="text-xs text-blue-300 truncate">{user?.designation || tr('Village Official', 'ಗ್ರಾಮ ಅಧಿಕಾರಿ')}</p>
        {user?.panchayatName && (
          <div className="mt-2 rounded-lg border border-blue-500/30 bg-blue-950/60 px-2.5 py-1.5">
            <div className="text-[11px] font-semibold text-white truncate">{tPanchayatName(user.panchayatName)}</div>
            <div className="font-mono text-[10px] text-blue-300">{user.panchayatCode}</div>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {t(item.labelKey)}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-1.5">
        <button
          type="button"
          onClick={toggleLang}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm text-blue-300 hover:bg-slate-800 hover:text-white transition"
        >
          <Languages className="h-4 w-4" />
          {lang === 'en' ? 'ಕನ್ನಡ (Kannada)' : 'English'}
        </button>
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition"
        >
          <ExternalLink className="h-4 w-4" />
          {t('publicPortal')}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-rose-300 hover:bg-rose-950/60 hover:text-rose-200 transition"
        >
          <LogOut className="h-4 w-4" />
          {t('signOut')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 w-64 max-w-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden no-print">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700"
          >
            <Menu className="h-4 w-4" />
            {tr('Menu', 'ಮೆನು')}
          </button>
          <span className="text-sm font-bold text-slate-900">
            {tr('GramSeva Admin', 'ಗ್ರಾಮಸೇವಾ ಆಡಳಿತ')}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-medium text-rose-600"
          >
            {t('logout')}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
