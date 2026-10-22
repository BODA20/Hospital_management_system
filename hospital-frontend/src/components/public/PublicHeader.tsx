import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthContext } from '../../app/AuthContext';
import { useLanguage } from '../../content/LanguageContext';
import {
  HeartPulse,
  Menu,
  X,
  Calendar,
  LogIn,
  LayoutDashboard,
  Globe
} from 'lucide-react';
import { Button } from '../ui/Button';

export const PublicHeader: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated } = useAuthContext();
  const { t, toggleLanguage, language, isRtl } = useLanguage();
  const location = useLocation();

  const roleRoutes: Record<string, string> = {
    owner: '/admin/dashboard',
    admin: '/admin/dashboard',
    doctor: '/doctor/dashboard',
    nurse: '/nurse/dashboard',
    patient: '/patient/dashboard',
    receptionist: '/reception/dashboard',
  };

  const dashboardPath = user ? roleRoutes[user.role] || '/patient/dashboard' : '/patient/dashboard';

  const bookAppointmentPath = isAuthenticated
    ? user?.role === 'patient'
      ? '/patient/my-appointments'
      : dashboardPath
    : '/signup';

  const isHome = location.pathname === '/';
  const isAbout = location.pathname === '/about';

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Top micro emergency announcement bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium text-slate-200">{t.brand.emergencyHotline}</span>
            <span className="hidden md:inline text-slate-400">| {t.brand.workingHours}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 font-medium transition-colors focus:outline-none"
              aria-label="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.nav.languageToggle}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main sticky navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo / Brand */}
            <Link
              to="/"
              className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-lg p-1"
              aria-label="PulseCare Hospital Homepage"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-600 to-teal-800 flex items-center justify-center text-white shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform">
                <HeartPulse className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-teal-700 transition-colors">
                  {t.brand.name}
                </span>
                <span className="text-[11px] font-medium text-slate-500 hidden sm:block">
                  {t.brand.tagline}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              <Link
                to="/"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isHome
                    ? 'text-teal-700 bg-teal-50 font-semibold'
                    : 'text-slate-600 hover:text-teal-700 hover:bg-slate-50'
                }`}
              >
                {t.nav.home}
              </Link>
              <Link
                to="/about"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isAbout
                    ? 'text-teal-700 bg-teal-50 font-semibold'
                    : 'text-slate-600 hover:text-teal-700 hover:bg-slate-50'
                }`}
              >
                {t.nav.about}
              </Link>
              <a
                href={isHome ? '#departments' : '/#departments'}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors"
              >
                {t.nav.departments}
              </a>
              <a
                href={isHome ? '#doctors' : '/#doctors'}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors"
              >
                {t.nav.doctors}
              </a>
              <a
                href={isHome ? '#contact' : '/#contact'}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-teal-700 hover:bg-slate-50 transition-colors"
              >
                {t.nav.contact}
              </a>
            </nav>

            {/* Desktop Action CTAs */}
            <div className="hidden sm:flex items-center gap-3">
              {isAuthenticated ? (
                <Link to={dashboardPath}>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<LayoutDashboard className="w-4 h-4 text-teal-600" />}
                    className="border-teal-200 text-teal-800 hover:bg-teal-50"
                  >
                    {t.nav.dashboard}
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<LogIn className="w-4 h-4 text-slate-600" />}
                  >
                    {t.nav.login}
                  </Button>
                </Link>
              )}

              <Link to={bookAppointmentPath}>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Calendar className="w-4 h-4" />}
                  className="shadow-md shadow-teal-700/20"
                >
                  {t.nav.bookAppointment}
                </Button>
              </Link>
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-700 hover:text-teal-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? t.nav.menuClose : t.nav.menuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Flyout Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white/98 backdrop-blur-lg px-4 pt-4 pb-6 space-y-4 shadow-xl animate-fade-in">
            <nav className="flex flex-col space-y-2">
              <Link
                to="/"
                onClick={handleNavClick}
                className={`px-3 py-2.5 rounded-lg text-base font-medium ${
                  isHome ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.nav.home}
              </Link>
              <Link
                to="/about"
                onClick={handleNavClick}
                className={`px-3 py-2.5 rounded-lg text-base font-medium ${
                  isAbout ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.nav.about}
              </Link>
              <a
                href={isHome ? '#departments' : '/#departments'}
                onClick={handleNavClick}
                className="px-3 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.nav.departments}
              </a>
              <a
                href={isHome ? '#doctors' : '/#doctors'}
                onClick={handleNavClick}
                className="px-3 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.nav.doctors}
              </a>
              <a
                href={isHome ? '#contact' : '/#contact'}
                onClick={handleNavClick}
                className="px-3 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.nav.contact}
              </a>
            </nav>

            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
              {isAuthenticated ? (
                <Link to={dashboardPath} onClick={handleNavClick}>
                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    leftIcon={<LayoutDashboard className="w-4 h-4 text-teal-600" />}
                  >
                    {t.nav.dashboard}
                  </Button>
                </Link>
              ) : (
                <Link to="/login" onClick={handleNavClick}>
                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    leftIcon={<LogIn className="w-4 h-4" />}
                  >
                    {t.nav.login}
                  </Button>
                </Link>
              )}

              <Link to={bookAppointmentPath} onClick={handleNavClick}>
                <Button
                  variant="primary"
                  className="w-full justify-center"
                  leftIcon={<Calendar className="w-4 h-4" />}
                >
                  {t.nav.bookAppointment}
                </Button>
              </Link>

              <button
                type="button"
                onClick={() => {
                  toggleLanguage();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2 mt-1"
              >
                <Globe className="w-4 h-4 text-teal-600" />
                <span>{language === 'en' ? 'التحويل إلى العربية' : 'Switch to English'}</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
