import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { useLanguage } from '../../content/LanguageContext';
import { hospitalContent } from '../../content/hospitalContent';
import { useAuthContext } from '../../app/AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { userService } from '../../services/userService';
import { Department, DoctorProfile } from '../../types/user.types';
import { Button } from '../../components/ui/Button';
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
  Activity,
  Lock,
  Users,
  Building2,
} from 'lucide-react';

interface DisplayDepartment {
  id: string | number;
  name: string;
  badge: string;
  description: string;
  iconName: string;
}

interface DisplayDoctor {
  id: string | number;
  name: string;
  specialty: string;
  department: string;
  experienceBadge: string;
  shiftLabel: string;
}

const extractList = <T,>(res: unknown): T[] => {
  const obj = res as { data?: unknown } | undefined;
  if (Array.isArray(obj?.data)) return obj.data as T[];
  const nested = obj?.data as { data?: unknown } | undefined;
  if (Array.isArray(nested?.data)) return nested.data as T[];
  if (Array.isArray(res)) return res as T[];
  return [];
};

export const LandingPage: React.FC = () => {
  const { t: rawT, language, isRtl } = useLanguage();
  const t = rawT || hospitalContent.en;
  const { user, isAuthenticated } = useAuthContext();
  const lx = t.landingExperience || hospitalContent.en.landingExperience;

  usePageMeta({
    title: `${t.brand.name} | ${t.hero.headline}`,
    description: t.hero.tagline,
  });

  const [apiDepartments, setApiDepartments] = useState<Department[]>([]);
  const [apiDoctors, setApiDoctors] = useState<DoctorProfile[]>([]);
  const [activeRoleTab, setActiveRoleTab] = useState<'patients' | 'doctors' | 'staff'>('patients');

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  useEffect(() => {
    let cancelled = false;

    const loadPublicCatalog = async () => {
      try {
        const [deptResult, docResult] = await Promise.allSettled([
          userService.getDepartments(),
          userService.getAllDoctors(),
        ]);
        if (cancelled) return;
        if (deptResult.status === 'fulfilled') {
          setApiDepartments(extractList<Department>(deptResult.value));
        }
        if (docResult.status === 'fulfilled') {
          setApiDoctors(extractList<DoctorProfile>(docResult.value));
        }
      } catch {
        // Gracefully fall back to localized static content
      }
    };

    loadPublicCatalog();

    return () => {
      cancelled = true;
    };
  }, []);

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
    Eye: <Eye className="w-6 h-6 text-teal-600" />,
    Smile: <Smile className="w-6 h-6 text-emerald-500" />,
  };

  const iconCycle = ['Heart', 'Brain', 'Baby', 'Bone', 'Eye', 'Smile'];

  const fallbackDepts = Array.isArray(t.departments?.items) ? t.departments.items : [];
  const fallbackDocs = Array.isArray(t.doctors?.items) ? t.doctors.items : [];

  const displayDepartments: DisplayDepartment[] =
    apiDepartments.length > 0
      ? apiDepartments.slice(0, 6).map((dept, index) => {
          const fallback = fallbackDepts.length > 0 ? fallbackDepts[index % fallbackDepts.length] : undefined;
          const localizedName =
            language === 'ar' ? dept.name_ar || dept.name_en : dept.name_en;
          return {
            id: dept.id,
            name: localizedName,
            badge: fallback?.badge || lx.availableLabel,
            description: fallback?.description || t.departments?.subtitle || '',
            iconName: iconCycle[index % iconCycle.length],
          };
        })
      : fallbackDepts.map((dept) => ({
          id: dept.id,
          name: dept.name,
          badge: dept.badge,
          description: dept.description,
          iconName: dept.iconName,
        }));

  const displayDoctors: DisplayDoctor[] =
    apiDoctors.length > 0
      ? apiDoctors.slice(0, 8).map((doc) => {
          const shiftRaw = (doc as DoctorProfile & { assigned_shift?: string }).assigned_shift;
          const shiftLabel =
            shiftRaw === 'Night'
              ? lx.shiftNight
              : shiftRaw === 'Morning'
              ? lx.shiftMorning
              : lx.availableLabel;
          return {
            id: doc.id,
            name: doc.full_name || doc.name || 'Clinical Specialist',
            specialty: doc.specialization || 'General Medicine',
            department:
              (language === 'ar' ? doc.department?.name_ar : doc.department?.name_en) ||
              doc.department_name ||
              t.brand.name,
            experienceBadge: `${doc.years_of_experience ?? 0}+ yrs`,
            shiftLabel,
          };
        })
      : fallbackDocs.map((doc) => ({
          id: doc.id,
          name: doc.name,
          specialty: doc.specialty,
          department: doc.department,
          experienceBadge: doc.experienceBadge,
          shiftLabel: lx.availableLabel,
        }));

  const activeTabContent =
    lx.roleExperience.tabs.find((tab) => tab.id === activeRoleTab) ||
    lx.roleExperience.tabs[0];

  const activeTabPath =
    activeRoleTab === 'patients'
      ? isAuthenticated
        ? dashboardPath
        : '/signup'
      : isAuthenticated
      ? dashboardPath
      : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* 1. Sticky Header */}
      <PublicHeader />

      <main className="flex-1">
        {/* 2. Modern Split Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-teal-50/80 via-white to-slate-50 py-16 lg:py-24 border-b border-slate-200/70">
          <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#0d9488_1px,transparent_1px)] [background-size:28px_28px]" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left: Value Proposition & CTAs */}
              <div className="lg:col-span-6 space-y-6 text-start">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 border border-teal-200/80 text-teal-800 text-xs font-semibold tracking-wide uppercase shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
                  <span>{t.hero.badge}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                  {t.hero.headline}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  {t.hero.tagline}
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                  <Link to={bookAppointmentPath}>
                    <Button
                      variant="primary"
                      size="lg"
                      leftIcon={<Calendar className="w-5 h-5" />}
                      className="w-full sm:w-auto shadow-lg shadow-teal-700/20 px-7"
                    >
                      {t.hero.ctaPrimary}
                    </Button>
                  </Link>

                  {isAuthenticated ? (
                    <Link to={dashboardPath}>
                      <Button
                        variant="outline"
                        size="lg"
                        leftIcon={<LayoutDashboard className="w-5 h-5 text-teal-600" />}
                        className="w-full sm:w-auto px-6 border-slate-300 bg-white"
                      >
                        {t.nav.dashboard}
                      </Button>
                    </Link>
                  ) : (
                    <Link to="/login">
                      <Button
                        variant="outline"
                        size="lg"
                        leftIcon={<LogIn className="w-5 h-5 text-slate-600" />}
                        className="w-full sm:w-auto px-6 border-slate-300 bg-white"
                      >
                        {t.hero.ctaSecondary}
                      </Button>
                    </Link>
                  )}
                </div>

                {/* Compact 3-Item Trust Bar */}
                <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2.5">
                  {lx.trustItems.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Live Clinic Preview Card */}
              <div className="lg:col-span-6">
                <div className="relative mx-auto max-w-lg">
                  <div className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-teal-200/40 via-emerald-100/30 to-slate-200/40 blur-2xl pointer-events-none" />
                  <div className="relative rounded-2xl bg-white border border-slate-200/80 shadow-floating overflow-hidden">
                    {/* Preview Card Header */}
                    <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
                          <Activity className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-semibold tracking-wide">
                          {lx.preview.headerTitle}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {lx.preview.liveBadge}
                      </span>
                    </div>

                    {/* Preview Body */}
                    <div className="p-5 sm:p-6 space-y-5">
                      {/* Doctor Availability Row */}
                      <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-teal-50/70 border border-teal-100">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white flex items-center justify-center shadow-sm shrink-0">
                            <Stethoscope className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{lx.preview.doctorName}</p>
                            <p className="text-xs text-slate-600 mt-0.5">{lx.preview.doctorDept}</p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {lx.preview.availableBadge}
                        </span>
                      </div>

                      {/* Upcoming Appointment + Queue + Vitals */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            <Calendar className="w-3.5 h-3.5 text-teal-600" />
                            <span>{lx.preview.appointmentLabel}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">{lx.preview.appointmentTime}</p>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            <Clock className="w-3.5 h-3.5 text-teal-600" />
                            <span>{lx.preview.queueLabel}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">{lx.preview.queueValue}</p>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            <Heart className="w-3.5 h-3.5 text-rose-500" />
                            <span>{lx.preview.vitalsLabel}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">{lx.preview.vitalsValue}</p>
                        </div>
                      </div>

                      {/* Security Footer Strip */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-teal-600" />
                          {lx.preview.encryptionNote}
                        </span>
                        <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. About Summary Section */}
        <section className="py-20 lg:py-24 bg-white border-b border-slate-200/70">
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
                <div className="p-6 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50/50 to-white hover:shadow-md transition-shadow space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                    <Heart className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{t.aboutSummary.missionTitle}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{t.aboutSummary.missionText}</p>
                </div>

                <div className="p-6 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50/60 to-white hover:shadow-md transition-shadow space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                    <Sparkles className="w-5 h-5 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{t.aboutSummary.visionTitle}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{t.aboutSummary.visionText}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Departments / Services Section */}
        <section id="departments" className="py-20 lg:py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.departments.sectionBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.departments.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.departments.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayDepartments.map((dept) => (
                <div
                  key={dept.id}
                  className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-300 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center group-hover:scale-105 transition-transform">
                        {departmentIcons[dept.iconName] || <Stethoscope className="w-6 h-6 text-teal-600" />}
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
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
                  </div>

                  <Link
                    to={bookAppointmentPath}
                    className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    <span>{lx.departmentAction}</span>
                    <ChevronRight
                      className={`w-4 h-4 text-teal-600 group-hover:translate-x-1 transition-transform ${
                        isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''
                      }`}
                    />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Doctors Section */}
        <section id="doctors" className="py-20 lg:py-24 bg-white border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.doctors.sectionBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.doctors.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.doctors.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between text-center space-y-4"
                >
                  <div className="flex flex-col items-center space-y-3">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-teal-700 to-teal-500 text-white flex items-center justify-center font-bold text-xl shadow-md shadow-teal-500/20">
                        <UserCheck className="w-9 h-9 text-white/95" />
                      </div>
                      <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-900">{doc.name}</h3>
                      <p className="text-xs font-semibold text-teal-700">{doc.specialty}</p>
                      <p className="text-[11px] text-slate-500">{doc.department}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {doc.shiftLabel}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">
                        {doc.experienceBadge}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={bookAppointmentPath}
                    className="pt-3 border-t border-slate-100 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{lx.doctorAction}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Interactive Role Experience Tabs */}
        <section className="py-20 lg:py-24 bg-gradient-to-b from-slate-50 to-teal-50/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {lx.roleExperience.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {lx.roleExperience.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {lx.roleExperience.subtitle}
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="flex justify-center mb-10">
              <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                {lx.roleExperience.tabs.map((tab) => {
                  const isActive = tab.id === activeRoleTab;
                  const tabIcon =
                    tab.id === 'patients' ? (
                      <Users className="w-4 h-4" />
                    ) : tab.id === 'doctors' ? (
                      <Stethoscope className="w-4 h-4" />
                    ) : (
                      <Building2 className="w-4 h-4" />
                    );
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveRoleTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-teal-700 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {tabIcon}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Tab Panel */}
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-card p-6 sm:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100 text-xs font-semibold">
                    {activeTabContent.label}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                    {activeTabContent.headline}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeTabContent.description}
                  </p>
                  <div className="pt-2">
                    <Link to={activeTabPath}>
                      <Button
                        variant="primary"
                        rightIcon={<ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />}
                      >
                        {activeTabContent.ctaLabel}
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {activeTabContent.highlights.map((item) => (
                    <div
                      key={item.title}
                      className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Streamlined Contact & Final CTA Banner */}
        <section id="contact" className="py-20 lg:py-24 bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                {t.contact.sectionBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {t.contact.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.contact.subtitle}
              </p>
            </div>

            {/* Contact Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
              <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200/70 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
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

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-slate-200/80 text-slate-700 flex items-center justify-center">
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

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-slate-200/80 text-slate-700 flex items-center justify-center">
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

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-slate-200/80 text-slate-700 flex items-center justify-center">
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

            {/* Inquiry Form + Final Dark-Teal CTA Banner */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Inquiry Card */}
              <div className="lg:col-span-7 rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm bg-white">
                <div className="mb-6 space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">{t.contact.form.title}</h3>
                  <p className="text-xs text-slate-500">{t.contact.form.subtitle}</p>
                </div>

                {formSubmitted && (
                  <div className="p-4 mb-6 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-800 flex items-center gap-2">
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
                        className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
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
                        className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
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
                      className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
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
                      className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white resize-none"
                    />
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
                    <span className="text-[11px] text-slate-500 italic text-center sm:text-end">
                      {t.contact.form.notice}
                    </span>
                  </div>
                </form>
              </div>

              {/* High-Contrast Dark-Teal Final CTA Banner */}
              <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white p-8 flex flex-col justify-between shadow-xl relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-teal-500/20 blur-3xl pointer-events-none" />
                <div className="relative z-10 space-y-5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-teal-200 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
                    {lx.finalCta.badge}
                  </span>

                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                    {lx.finalCta.title}
                  </h3>

                  <p className="text-sm text-teal-100/90 leading-relaxed">
                    {lx.finalCta.subtitle}
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row lg:flex-col gap-3">
                    <Link to={bookAppointmentPath}>
                      <Button
                        variant="secondary"
                        size="lg"
                        rightIcon={<ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />}
                        className="w-full bg-white text-teal-900 hover:bg-teal-50 font-bold"
                      >
                        {isAuthenticated ? t.nav.dashboard : lx.finalCta.primaryBtn}
                      </Button>
                    </Link>

                    {!isAuthenticated && (
                      <Link to="/login">
                        <Button
                          variant="outline"
                          size="lg"
                          className="w-full border-teal-400/40 text-white hover:bg-white/10"
                        >
                          {lx.finalCta.secondaryBtn}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="relative z-10 mt-8 pt-5 border-t border-white/15 flex items-start gap-2.5 text-xs text-teal-100/85">
                  <MapPin className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
                  <span>{t.brand.address}</span>
                </div>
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
