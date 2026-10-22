import React from 'react';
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
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  UserCheck,
  ArrowRight,
  Stethoscope,
  Building2,
  ClipboardList,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user, isAuthenticated } = useAuthContext();

  usePageMeta({
    title: t.aboutPage.metaTitle,
    description: t.aboutPage.metaDescription,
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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Shared Sticky Header */}
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="bg-gradient-to-b from-teal-50/80 via-white to-slate-50 pt-16 pb-20 border-b border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-semibold uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5 text-teal-700" />
                <span>{t.aboutPage.heroBadge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {t.aboutPage.headline}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
                {t.aboutPage.subtitle}
              </p>
            </div>
          </div>
        </section>

        {/* Story Section */}
        <section className="py-16 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 uppercase tracking-wider">
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                  <span>Clinical Heritage</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {t.aboutPage.storyTitle}
                </h2>
                <div className="space-y-4 text-slate-600 leading-relaxed text-sm sm:text-base">
                  {t.aboutPage.storyParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="p-8 rounded-2xl bg-gradient-to-br from-teal-800 to-slate-900 text-white shadow-xl space-y-6">
                  <div className="w-12 h-12 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
                    <Heart className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    Patient-First Healthcare Commitment
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    We maintain stringent clinical safety measures, verified physician qualifications, and an unbroken continuum of care from outpatient consultation to post-visit checkups.
                  </p>
                  <div className="pt-4 border-t border-slate-700/80 flex items-center justify-between text-xs text-teal-300">
                    <span>Clinical Quality & Patient Safety</span>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission and Vision */}
        <section className="py-16 md:py-20 bg-slate-50 border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.aboutPage.missionVisionTitle}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Guided by Mission, Driven by Vision
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="p-8 border-teal-200/80 bg-white shadow-sm hover:shadow-md transition-shadow space-y-4">
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                  <Heart className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {t.aboutPage.missionTitle}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t.aboutPage.missionText}
                </p>
              </Card>

              <Card className="p-8 border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow space-y-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                  <Sparkles className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {t.aboutPage.visionTitle}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t.aboutPage.visionText}
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-16 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.aboutPage.valuesTitle}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.aboutPage.valuesSubtitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.aboutPage.values.map((val, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-teal-300 hover:bg-white hover:shadow-md transition-all space-y-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-sm">
                    0{idx + 1}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{val.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How Our Online System Works Section */}
        <section className="py-16 md:py-24 bg-gradient-to-b from-slate-50 to-teal-50/40 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
                <ClipboardList className="w-4 h-4 text-teal-600" />
                <span>Seamless Patient Portal</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.aboutPage.workflowTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.aboutPage.workflowSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {t.aboutPage.steps.map((st, idx) => (
                <div
                  key={st.step}
                  className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-4 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-teal-600 font-mono">
                      {st.step}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 mb-1.5">
                      {st.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {st.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-16 md:py-20 bg-slate-900 text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
              {t.aboutPage.cta.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {t.aboutPage.cta.subtitle}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to={bookAppointmentPath} className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<Calendar className="w-5 h-5" />}
                  className="w-full sm:w-auto px-8 shadow-lg shadow-teal-500/25"
                >
                  {t.aboutPage.cta.buttonText}
                </Button>
              </Link>
              <Link to="/" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto px-6 border-slate-700 text-white hover:bg-slate-800"
                >
                  {t.nav.home}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Shared Footer */}
      <PublicFooter />
    </div>
  );
};
