import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Layers,
  MessageSquare,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  Bell,
  Search,
  Plus,
  Sparkles,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import { routeEnter } from '../utils/motion';
import { initPageScrollAnimations } from '../utils/pageScrollAnimations';

export function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const pageContentRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (pageContentRef.current) {
      routeEnter(pageContentRef.current, { duration: 0.2, y: 10 });
      let cleanup = null;
      const timer = setTimeout(() => {
        if (pageContentRef.current) {
          cleanup = initPageScrollAnimations(pageContentRef.current);
        }
      }, 60);

      return () => {
        clearTimeout(timer);
        if (cleanup) cleanup();
      };
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const workspaceNav = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Library', path: '/resumes', icon: FileText },
    { name: 'Jobs', path: '/jobs', icon: Briefcase },
    { name: 'Applications', path: '/applications', icon: Layers },
    { name: 'Interview Prep', path: '/interview', icon: MessageSquare },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 }
  ];

  const systemNav = [
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Help & Support', path: '/help', icon: HelpCircle }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleLogoClick = (e) => {
    e?.preventDefault?.();
    window.location.replace('/');
  };

  const getBreadcrumbTitle = () => {
    const p = location.pathname;
    if (p.startsWith('/resumes')) return 'Resume Intelligence Library';
    if (p.startsWith('/jobs')) return 'Target Jobs & ATS Intelligence';
    if (p.startsWith('/applications')) return 'Application Tracker Pipeline';
    if (p.startsWith('/interview')) return 'AI Interview Simulator';
    if (p.startsWith('/analytics')) return 'Performance Telemetry & Analytics';
    if (p.startsWith('/settings')) return 'Account & Security Settings';
    if (p.startsWith('/help')) return 'Help & Support Center';
    return 'Executive Career Dashboard';
  };

  const navShellJSX = (
    <>
      {/* ── DESKTOP FIXED SIDEBAR ── */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-72 bg-surface-light border-r border-border-subtle z-50 flex-col justify-between">
        <div className="flex flex-col flex-1 min-h-0">

          {/* Sidebar Brand Header */}
          <div className="h-16 px-6 flex items-center justify-between gap-2 border-b border-border-subtle">
            <div
              onClick={handleLogoClick}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer group select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleLogoClick(e)}
              aria-label="CareerCopilot Home"
            >
              <div className="w-8 h-8 rounded-xl bg-surface-dark flex items-center justify-center text-hero-mint font-extrabold text-base shadow-sm group-hover:scale-105 transition-transform duration-200">
                ✦
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-text-primary text-sm tracking-tight truncate group-hover:text-primary transition-colors">CareerCopilot</span>
                <span className="text-[10px] text-text-tertiary -mt-0.5">Intelligence Suite</span>
              </div>
            </div>
            <span className="bg-surface-container text-text-secondary border border-border-subtle text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
              AI v2.4
            </span>
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">

            {/* Workspace Group */}
            <div className="space-y-1">
              <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-text-tertiary">
                Workspace
              </div>
              <nav className="space-y-0.5">
                {workspaceNav.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.path ||
                    (item.path !== '/dashboard' && location.pathname.startsWith(`${item.path}`));
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
                        isActive
                          ? 'bg-surface-dark text-on-primary font-semibold shadow-sm'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface-container'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            {/* System Group */}
            <div className="space-y-1">
              <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-text-tertiary">
                System
              </div>
              <nav className="space-y-0.5">
                {systemNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
                        isActive
                          ? 'bg-surface-dark text-on-primary font-semibold shadow-sm'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface-container'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Sidebar User Footer */}
        <div className="p-4 bg-surface-container-low border-t border-border-subtle">
          <div className="bg-surface-light p-3 rounded-2xl border border-border-subtle flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex-shrink-0">
                <div className="w-9 h-9 rounded-full bg-hero-mint/15 border border-hero-mint/30 text-hero-mint font-extrabold flex items-center justify-center text-sm">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-success-green rounded-full ring-2 ring-surface-light" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-text-primary text-xs truncate">
                  {user?.name || 'User'}
                </span>
                <span className="text-[10px] text-text-secondary truncate">
                  {user?.targetRole || 'Software Engineer'}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-text-secondary hover:text-error p-1.5 rounded-lg hover:bg-surface-container transition-colors flex-shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2.5 px-1 flex items-center justify-between text-[11px]">
            <span className="bg-success-pill-bg text-success-green border border-success-green/20 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 text-[10px]">
              ✦ {user?.plan === 'pro' ? 'Pro Member' : 'Free Tier'}
            </span>
            <span className="text-text-tertiary">840 / 1000 Credits</span>
          </div>
        </div>
      </aside>

      {/* ── DESKTOP FIXED TOP HEADER ── */}
      <header className="hidden lg:flex fixed top-0 right-0 left-72 h-16 bg-surface-light/95 backdrop-blur-xl z-40 border-b border-border-subtle px-8 items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-text-tertiary">Workspace</span>
          <ChevronRight className="w-3.5 h-3.5 text-text-tertiary" />
          <span className="text-text-primary font-bold">{getBreadcrumbTitle()}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Search */}
          <div className="flex items-center gap-2 bg-surface-container border border-border-subtle px-3.5 py-1.5 rounded-full text-xs text-text-secondary hover:border-on-surface-variant transition-colors cursor-pointer w-60">
            <Search className="w-3.5 h-3.5 text-text-tertiary flex-shrink-0" />
            <span className="flex-1 truncate">Search roles, resumes, metrics...</span>
            <kbd className="bg-surface-container-high text-text-tertiary text-[10px] px-1.5 py-0.5 rounded font-mono flex-shrink-0">⌘K</kbd>
          </div>

          {/* Notification Bell */}
          <button className="relative p-2 rounded-full text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-warning-amber rounded-full" />
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/jobs/analyze')}
            className="flex items-center gap-1.5 !text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Quick Action
          </Button>

          {/* User Avatar with Smooth Dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className={`w-8 h-8 rounded-full bg-hero-mint/15 border border-hero-mint/30 text-hero-mint font-bold flex items-center justify-center text-xs cursor-pointer transition-all duration-300 focus:outline-none ${
                userMenuOpen ? 'ring-2 ring-hero-mint/60 scale-105 shadow-sm' : 'hover:ring-2 hover:ring-hero-mint/40'
              }`}
              aria-label="User account menu"
            >
              <span className={`transition-transform duration-300 ${userMenuOpen ? 'scale-110' : ''}`}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
            </button>

            <div
              className={`absolute right-0 mt-2 w-64 bg-surface-light/95 backdrop-blur-xl rounded-2xl shadow-2xl p-2 border border-border-subtle z-50 transition-all duration-200 ease-out origin-top-right ${
                userMenuOpen
                  ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                  : 'opacity-0 -translate-y-2 scale-95 pointer-events-none invisible'
              }`}
            >
              <div className="p-3 border-b border-border-subtle/70 mb-1">
                <p className="text-xs font-bold text-text-primary truncate">{user?.name || 'User'}</p>
                <p className="text-[11px] text-text-secondary truncate">{user?.email || 'user@example.com'}</p>
                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="bg-success-pill-bg text-success-green border border-success-green/20 font-semibold px-2 py-0.5 rounded-full">
                    ✦ {user?.plan === 'pro' ? 'Pro Member' : 'Free Tier'}
                  </span>
                  <span className="text-text-tertiary">840 Credits left</span>
                </div>
              </div>

              <div className="space-y-0.5">
                <button
                  onClick={() => { setUserMenuOpen(false); navigate('/dashboard'); }}
                  className="dropdown-item w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-container transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-text-secondary" />
                  Dashboard
                </button>
                <button
                  onClick={() => { setUserMenuOpen(false); navigate('/resumes'); }}
                  className="dropdown-item w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-container transition-colors"
                >
                  <FileText className="w-4 h-4 text-text-secondary" />
                  My Resumes
                </button>
                <button
                  onClick={() => { setUserMenuOpen(false); navigate('/jobs'); }}
                  className="dropdown-item w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-container transition-colors"
                >
                  <Briefcase className="w-4 h-4 text-text-secondary" />
                  Target Jobs
                </button>
                <button
                  onClick={() => { setUserMenuOpen(false); navigate('/settings'); }}
                  className="dropdown-item w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-container transition-colors"
                >
                  <Settings className="w-4 h-4 text-text-secondary" />
                  Settings
                </button>
              </div>

              <div className="mt-1.5 pt-1.5 border-t border-border-subtle/70">
                <button
                  onClick={() => { setUserMenuOpen(false); handleLogout(); }}
                  className="dropdown-item w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-error hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── MOBILE TOP HEADER ── */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 w-full bg-surface-light border-b border-border-subtle h-16 px-4 flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div
          onClick={handleLogoClick}
          className="flex items-center gap-2 cursor-pointer group select-none"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleLogoClick(e)}
          aria-label="CareerCopilot Home"
        >
          <div className="w-8 h-8 rounded-xl bg-surface-dark flex items-center justify-center text-hero-mint font-bold text-base group-hover:scale-105 transition-transform duration-200">
            ✦
          </div>
          <span className="font-bold text-text-primary text-base tracking-tight group-hover:text-primary transition-colors">CareerCopilot</span>
        </div>

        <div className="flex items-center gap-2">
          <button className="relative p-2 rounded-full text-text-secondary hover:bg-surface-container transition-colors">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-warning-amber rounded-full" />
          </button>
          {/* Animated Morphing Hamburger Icon */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-9 h-9 rounded-xl flex flex-col items-center justify-center gap-[5px] p-2 text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors focus:outline-none"
            aria-label="Toggle navigation drawer"
          >
            <span
              className={`w-5 h-[2px] bg-current rounded-full transition-all duration-300 ease-out origin-center ${
                mobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''
              }`}
            />
            <span
              className={`w-5 h-[2px] bg-current rounded-full transition-all duration-200 ease-out ${
                mobileMenuOpen ? 'opacity-0 scale-x-0' : 'opacity-100'
              }`}
            />
            <span
              className={`w-5 h-[2px] bg-current rounded-full transition-all duration-300 ease-out origin-center ${
                mobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''
              }`}
            />
          </button>
        </div>
      </header>

      {/* ── MOBILE MENU DRAWER ── */}
      <div
        className={`lg:hidden fixed inset-0 z-50 top-16 bg-surface-light/95 backdrop-blur-2xl flex flex-col overflow-y-auto transition-all duration-300 ease-out ${
          mobileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto visible'
            : 'opacity-0 -translate-y-4 pointer-events-none invisible'
        }`}
      >
        <div className="p-5 flex flex-col space-y-1 flex-1">
          <div className="pb-1 text-[10px] font-bold uppercase tracking-widest text-text-tertiary px-3 mb-1">
            Workspace
          </div>
          {workspaceNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path ||
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-surface-container text-text-primary font-bold shadow-sm'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-container'
                }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

          <div className="pt-4 pb-1 text-[10px] font-bold uppercase tracking-widest text-text-tertiary px-3 mb-1">
            System
          </div>
          {systemNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-surface-container text-text-primary font-bold shadow-sm'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-container'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Mobile Drawer Footer */}
        <div className="p-5 border-t border-border-subtle">
          <div className="flex items-center gap-3 mb-4 px-1">
            <div className="w-9 h-9 rounded-full bg-hero-mint/15 border border-hero-mint/30 text-hero-mint font-bold flex items-center justify-center text-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-semibold text-text-primary text-sm truncate">{user?.name || 'User'}</span>
              <span className="text-xs text-text-secondary truncate">{user?.targetRole || 'Software Engineer'}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border-subtle text-error text-sm font-medium hover:bg-surface-container transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
        {/* ── MOBILE BOTTOM NAVIGATION BAR ── */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface-light/95 backdrop-blur-xl border-t border-border-subtle px-2 py-2 flex items-center justify-around shadow-[0_-1px_2px_rgba(0,0,0,0.04)]">
          {workspaceNav.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path ||
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-colors min-w-[56px] ${
                  isActive ? 'text-text-primary font-bold' : 'text-text-secondary'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span className="text-[9px] mt-0.5 font-medium">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background font-body-base text-text-primary selection:bg-secondary-container selection:text-on-secondary-fixed">
      {mounted && typeof document !== 'undefined' ? createPortal(navShellJSX, document.body) : navShellJSX}

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="lg:pl-72 flex flex-col min-h-screen">
        <main className="w-full min-h-screen px-4 sm:px-6 lg:px-10 pt-20 lg:pt-20 pb-24 lg:pb-10">
          <div ref={pageContentRef} key={location.pathname} className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
