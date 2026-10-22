import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { useLanguage } from '../../content/LanguageContext';
import { useAuthContext } from '../../app/AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  Heart,
  Brain,
  Baby,
  Bone,
  Eye,
  Smile,
  ShieldCheck,
  Sparkles,
  Clock,
  Users,
  Calendar,
  LogIn,
  LayoutDashboard,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Clock3,
  UserCheck,
  Stethoscope,
  Send,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user, isAuthenticated } = useAuthContext();

  usePageMeta({
    title: `${t.brand.name} | ${t.hero.headline}`,
    description: t.hero.tagline,
  });

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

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

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const departmentIcons: Record<string, React.ReactNode> = {
    Heart: <Heart className="w-6 h-6 text-rose-500" />,
    Brain: <Brain className="w-6 h-6 text-purple-500" />,
    Baby: <Baby className="w-6 h-6 text-amber-500" />,
    Bone: <Bone className="w-6 h-6 text-blue-500" />,
    Eye: <Eye className="w-6 h-6 text-teal-500" />,
    Smile: <Smile className="w-6 h-6 text-emerald-500" />,
  };

  const valueIcons: Record<string, React.ReactNode> = {
    ShieldCheck: <ShieldCheck className="w-7 h-7 text-teal-600" />,
    Sparkles: <Sparkles className="w-7 h-7 text-teal-600" />,
    Clock: <Clock className="w-7 h-7 text-teal-600" />,
    Users: <Users className="w-7 h-7 text-teal-600" />,
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* 1. Sticky Header */}
      <PublicHeader />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-slate-50 pt-16 pb-20 md:pt-24 md:pb-28">
          <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#0d9488_1px,transparent_1px)] [background-size:24px_24px]"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 border border-teal-200/80 text-teal-800 text-xs font-semibold tracking-wide uppercase shadow-sm">
                <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse"></span>
                <span>{t.hero.badge}</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                {t.hero.headline}
              </h1>

              {/* One-sentence tagline */}
              <p className="text-base sm:text-lg md:text-xl text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
                {t.hero.tagline}
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                <Link to={bookAppointmentPath} className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={<Calendar className="w-5 h-5" />}
                    className="w-full sm:w-auto shadow-lg shadow-teal-700/25 px-8"
                  >
                    {t.hero.ctaPrimary}
                  </Button>
                </Link>

                {isAuthenticated ? (
                  <Link to={dashboardPath} className="w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="lg"
                      leftIcon={<LayoutDashboard className="w-5 h-5 text-teal-600" />}
                      className="w-full sm:w-auto px-6 border-slate-300"
                    >
                      {t.nav.dashboard}
                    </Button>
                  </Link>
                ) : (
                  <Link to="/login" className="w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="lg"
                      leftIcon={<LogIn className="w-5 h-5 text-slate-600" />}
                      className="w-full sm:w-auto px-6 border-slate-300"
                    >
                      {t.hero.ctaSecondary}
                    </Button>
                  </Link>
                )}
              </div>

              <p className="text-xs text-slate-500 pt-2">{t.hero.disclaimer}</p>
            </div>
          </div>
        </section>

        {/* 3. About Summary Section */}
        <section className="py-16 md:py-24 bg-white border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                  <span>{t.aboutSummary.sectionBadge}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {t.aboutSummary.title}
                </h2>
                <div className="pt-2">
                  <Link to="/about">
                    <Button
                      variant="outline"
                      rightIcon={<ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />}
                      className="border-teal-300 text-teal-800 hover:bg-teal-50"
                    >
                      {t.aboutSummary.learnMoreBtn}
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card className="border-teal-100 bg-gradient-to-br from-teal-50/50 to-white hover:shadow-md transition-shadow">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                      <Heart className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {t.aboutSummary.missionTitle}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {t.aboutSummary.missionText}
                    </p>
                  </div>
                </Card>

                <Card className="border-slate-200 bg-gradient-to-br from-slate-50/50 to-white hover:shadow-md transition-shadow">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                      <Sparkles className="w-5 h-5 text-teal-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {t.aboutSummary.visionTitle}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {t.aboutSummary.visionText}
                    </p>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Departments / Services Section */}
        <section id="departments" className="py-16 md:py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.departments.sectionBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.departments.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.departments.subtitle}
              </p>
              <div className="inline-block text-[11px] font-medium text-slate-500 bg-slate-200/60 px-3 py-1 rounded-full">
                {t.departments.placeholderNotice}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {t.departments.items.map((dept) => (
                <Card
                  key={dept.id}
                  className="hover:border-teal-300 hover:shadow-lg transition-all duration-200 group bg-white"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                        {departmentIcons[dept.iconName] || <Stethoscope className="w-6 h-6 text-teal-600" />}
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-teal-50 text-teal-700 border border-teal-100">
                        {dept.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                        {dept.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                        {dept.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-teal-700">
                      <span>Available for consultation</span>
                      <ChevronRight className={`w-4 h-4 text-teal-600 group-hover:translate-x-1 transition-transform ${isRtl ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Doctors Section */}
        <section id="doctors" className="py-16 md:py-24 bg-white border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.doctors.sectionBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.doctors.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.doctors.subtitle}
              </p>
              <div className="inline-block text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                {t.doctors.placeholderNotice}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.doctors.items.map((doc) => (
                <Card
                  key={doc.id}
                  className="hover:shadow-md transition-shadow text-center bg-white border-slate-200"
                >
                  <div className="flex flex-col items-center space-y-3">
                    {/* Placeholder Avatar */}
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center font-bold text-xl shadow-md shadow-teal-500/20">
                        <UserCheck className="w-10 h-10 text-white/90" />
                      </div>
                      <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white"></span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-900">{doc.name}</h3>
                      <p className="text-xs font-semibold text-teal-700">{doc.specialty}</p>
                      <p className="text-[11px] text-slate-500">{doc.department}</p>
                    </div>

                    <div className="w-full pt-3 border-t border-slate-100 text-[11px] text-slate-600 space-y-1">
                      <p className="italic text-slate-500">{doc.qualification}</p>
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {doc.experienceBadge}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Why Choose Us Section */}
        <section className="py-16 md:py-24 bg-gradient-to-b from-slate-50 to-teal-50/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.whyChooseUs.sectionBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.whyChooseUs.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.whyChooseUs.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.whyChooseUs.items.map((item) => (
                <div
                  key={item.id}
                  className="p-6 rounded-xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow space-y-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                    {valueIcons[item.iconName] || <CheckCircle2 className="w-7 h-7 text-teal-600" />}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Contact Section */}
        <section id="contact" className="py-16 md:py-24 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.contact.sectionBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.contact.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.contact.subtitle}
              </p>
            </div>

            {/* Contact Information Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <div className="p-5 rounded-xl bg-rose-50/60 border border-rose-200/70 space-y-2">
                <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800">
                  {t.contact.cards.emergency.title}
                </h4>
                <p className="text-xs text-rose-700">{t.contact.cards.emergency.desc}</p>
                <p className="text-sm font-bold text-rose-900 pt-1 font-mono">
                  {t.contact.cards.emergency.value}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="w-9 h-9 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {t.contact.cards.phone.title}
                </h4>
                <p className="text-xs text-slate-600">{t.contact.cards.phone.desc}</p>
                <p className="text-sm font-bold text-slate-900 pt-1 font-mono">
                  {t.contact.cards.phone.value}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="w-9 h-9 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {t.contact.cards.email.title}
                </h4>
                <p className="text-xs text-slate-600">{t.contact.cards.email.desc}</p>
                <p className="text-sm font-bold text-slate-900 pt-1 break-all">
                  {t.contact.cards.email.value}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="w-9 h-9 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
                  <Clock3 className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {t.contact.cards.hours.title}
                </h4>
                <p className="text-xs text-slate-600">{t.contact.cards.hours.desc}</p>
                <p className="text-sm font-bold text-slate-900 pt-1">
                  {t.contact.cards.hours.value}
                </p>
              </div>
            </div>

            {/* Contact Form + Map Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form */}
              <div className="lg:col-span-7">
                <Card className="p-6 sm:p-8 border-slate-200 shadow-sm bg-white">
                  <div className="mb-6 space-y-1">
                    <h3 className="text-lg font-bold text-slate-900">
                      {t.contact.form.title}
                    </h3>
                    <p className="text-xs text-slate-500">{t.contact.form.subtitle}</p>
                  </div>

                  {formSubmitted && (
                    <div className="p-4 mb-6 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>{t.contact.form.submittedNotice}</span>
                    </div>
                  )}

                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          {t.contact.form.nameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder={t.contact.form.namePlaceholder}
                          className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          {t.contact.form.emailLabel}
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder={t.contact.form.emailPlaceholder}
                          className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t.contact.form.subjectLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder={t.contact.form.subjectPlaceholder}
                        className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        {t.contact.form.messageLabel}
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder={t.contact.form.messagePlaceholder}
                        className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white resize-none"
                      ></textarea>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <Button
                        type="submit"
                        variant="primary"
                        leftIcon={<Send className="w-4 h-4" />}
                        className="w-full sm:w-auto"
                      >
                        {t.contact.form.submitBtn}
                      </Button>
                      <span className="text-[11px] text-slate-500 italic text-center sm:text-right">
                        {t.contact.form.notice}
                      </span>
                    </div>
                  </form>
                </Card>
              </div>

              {/* Map embed placeholder */}
              <div className="lg:col-span-5 space-y-4">
                <Card className="p-6 border-slate-200 bg-slate-50 flex flex-col justify-between h-full min-h-[380px]">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <MapPin className="w-5 h-5 text-teal-600" />
                      <span>{t.contact.map.title}</span>
                    </div>
                    <p className="text-xs text-slate-600">{t.contact.map.subtitle}</p>
                    <div className="text-xs text-slate-500">{t.brand.address}</div>
                  </div>

                  {/* Visual Map Canvas Placeholder */}
                  <div className="my-4 h-56 rounded-lg border border-dashed border-teal-300 bg-teal-50/50 flex flex-col items-center justify-center p-4 text-center space-y-2">
                    <MapPin className="w-8 h-8 text-teal-600 animate-bounce" />
                    <p className="text-xs font-semibold text-slate-800">
                      PulseCare Hospital Campus Location
                    </p>
                    <p className="text-[11px] text-slate-500 max-w-xs">
                      {t.contact.map.placeholderNotice}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
                    <span>Valet & Emergency Drop-off available</span>
                    <span className="font-semibold text-teal-700">Gate 1 & 2</span>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. Footer */}
      <PublicFooter />
    </div>
  );
};
