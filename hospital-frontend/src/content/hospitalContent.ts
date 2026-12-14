export type Language = 'en' | 'ar';

export interface DepartmentItem {
  id: string;
  name: string;
  description: string;
  iconName: 'Heart' | 'Brain' | 'Baby' | 'Bone' | 'Eye' | 'Smile';
  badge: string;
}

export interface DoctorItem {
  id: string;
  name: string;
  specialty: string;
  department: string;
  qualification: string;
  experienceBadge: string;
  isPlaceholder: boolean;
}

export interface ValuePoint {
  id: string;
  title: string;
  description: string;
  iconName: 'ShieldCheck' | 'Sparkles' | 'Clock' | 'Users';
}

export interface SystemStep {
  step: string;
  title: string;
  description: string;
}

export interface HospitalCopy {
  brand: {
    name: string;
    tagline: string;
    emergencyHotline: string;
    phone: string;
    email: string;
    address: string;
    workingHours: string;
  };
  nav: {
    home: string;
    about: string;
    departments: string;
    doctors: string;
    contact: string;
    login: string;
    dashboard: string;
    bookAppointment: string;
    menuOpen: string;
    menuClose: string;
    languageToggle: string;
  };
  hero: {
    badge: string;
    headline: string;
    tagline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    disclaimer: string;
  };
  aboutSummary: {
    sectionBadge: string;
    title: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    learnMoreBtn: string;
  };
  departments: {
    sectionBadge: string;
    title: string;
    subtitle: string;
    placeholderNotice: string;
    items: DepartmentItem[];
  };
  doctors: {
    sectionBadge: string;
    title: string;
    subtitle: string;
    placeholderNotice: string;
    items: DoctorItem[];
  };
  whyChooseUs: {
    sectionBadge: string;
    title: string;
    subtitle: string;
    items: ValuePoint[];
  };
  contact: {
    sectionBadge: string;
    title: string;
    subtitle: string;
    cards: {
      emergency: { title: string; desc: string; value: string };
      phone: { title: string; desc: string; value: string };
      email: { title: string; desc: string; value: string };
      hours: { title: string; desc: string; value: string };
    };
    form: {
      title: string;
      subtitle: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      submitBtn: string;
      notice: string;
      submittedNotice: string;
    };
    map: {
      title: string;
      subtitle: string;
      placeholderNotice: string;
    };
  };
  aboutPage: {
    metaTitle: string;
    metaDescription: string;
    heroBadge: string;
    headline: string;
    subtitle: string;
    storyTitle: string;
    storyParagraphs: string[];
    missionVisionTitle: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    valuesTitle: string;
    valuesSubtitle: string;
    values: { title: string; desc: string }[];
    workflowTitle: string;
    workflowSubtitle: string;
    steps: SystemStep[];
    cta: {
      title: string;
      subtitle: string;
      buttonText: string;
    };
  };
  footer: {
    aboutText: string;
    quickLinksTitle: string;
    servicesTitle: string;
    contactTitle: string;
    rightsReserved: string;
    privacy: string;
    terms: string;
    placeholderNotice: string;
  };
  landingExperience: {
    trustItems: string[];
    preview: {
      headerTitle: string;
      liveBadge: string;
      doctorName: string;
      doctorDept: string;
      availableBadge: string;
      appointmentLabel: string;
      appointmentTime: string;
      queueLabel: string;
      queueValue: string;
      vitalsLabel: string;
      vitalsValue: string;
      encryptionNote: string;
    };
    departmentAction: string;
    doctorAction: string;
    availableLabel: string;
    shiftMorning: string;
    shiftNight: string;
    roleExperience: {
      badge: string;
      title: string;
      subtitle: string;
      tabs: Array<{
        id: 'patients' | 'doctors' | 'staff';
        label: string;
        headline: string;
        description: string;
        highlights: Array<{ title: string; detail: string }>;
        ctaLabel: string;
      }>;
    };
    finalCta: {
      badge: string;
      title: string;
      subtitle: string;
      primaryBtn: string;
      secondaryBtn: string;
    };
  };
}

export const hospitalContent: Record<Language, HospitalCopy> = {
  en: {
    brand: {
      name: 'PulseCare Hospital',
      tagline: 'Compassionate, Modern & Patient-Centered Healthcare',
      emergencyHotline: '+20 2 19999 (24/7 Hotline)',
      phone: '+20 2 3345 6789',
      email: 'care@pulsecare-hospital.example',
      address: 'Plot 42 Medical District, New Cairo, Egypt',
      workingHours: 'Outpatient: Daily 8:00 AM – 10:00 PM | Emergency: 24/7',
    },
    nav: {
      home: 'Home',
      about: 'About Us',
      departments: 'Departments',
      doctors: 'Medical Team',
      contact: 'Contact',
      login: 'Log In',
      dashboard: 'Go to Dashboard',
      bookAppointment: 'Book Appointment',
      menuOpen: 'Open Navigation Menu',
      menuClose: 'Close Navigation Menu',
      languageToggle: 'العربية',
    },
    hero: {
      badge: 'Comprehensive Healthcare Platform',
      headline: 'Dedicated to Your Health, Guided by Excellence',
      tagline: 'Experience compassionate medical care, state-of-the-art diagnostics, and seamless digital appointment booking with certified specialists.',
      ctaPrimary: 'Book an Appointment',
      ctaSecondary: 'Patient Portal',
      disclaimer: 'Certified clinical specialists providing personalized medical pathways for every family member.',
    },
    aboutSummary: {
      sectionBadge: 'Our Commitment',
      title: 'A Modern Sanctuary for Healing and Medical Innovation',
      missionTitle: 'Our Mission',
      missionText: 'To deliver compassionate, accessible, and high-quality clinical healthcare that empowers individuals and strengthens community well-being.',
      visionTitle: 'Our Vision',
      visionText: 'To be the standard of clinical excellence and patient trust through continuous innovation, ethical medicine, and seamless digital care.',
      learnMoreBtn: 'Explore Our Story & Values',
    },
    departments: {
      sectionBadge: 'Clinical Specialties',
      title: 'Comprehensive Department Care',
      subtitle: 'Our multidisciplinary clinics are equipped to provide focused diagnosis, personalized treatments, and long-term recovery programs.',
      placeholderNotice: 'Representative specialty overview for system demonstration.',
      items: [
        {
          id: 'cardiology',
          name: 'Cardiology & Heart Care',
          description: 'Non-invasive diagnostics, preventive cardiac screenings, and dedicated heart rhythm management.',
          iconName: 'Heart',
          badge: 'Cardiac Center',
        },
        {
          id: 'neurology',
          name: 'Neurology & Brain Health',
          description: 'Specialized clinical assessment for neuromuscular conditions, headaches, and neurological disorders.',
          iconName: 'Brain',
          badge: 'Neuro Care',
        },
        {
          id: 'pediatrics',
          name: 'Pediatrics & Child Wellness',
          description: 'Compassionate developmental monitoring, immunizations, and acute childhood illness management.',
          iconName: 'Baby',
          badge: 'Family First',
        },
        {
          id: 'orthopedics',
          name: 'Orthopedics & Joint Clinic',
          description: 'Joint health, sports injury rehabilitation, and individualized bone mobility therapy.',
          iconName: 'Bone',
          badge: 'Mobility Clinic',
        },
        {
          id: 'ophthalmology',
          name: 'Ophthalmology & Vision',
          description: 'Precision vision evaluations, diagnostic retina checks, and preventive optical care.',
          iconName: 'Eye',
          badge: 'Vision Suite',
        },
        {
          id: 'dental',
          name: 'Dentistry & Oral Health',
          description: 'Preventive dental hygiene, restorative treatments, and aesthetic smile maintenance.',
          iconName: 'Smile',
          badge: 'Dental Suite',
        },
      ],
    },
    doctors: {
      sectionBadge: 'Medical Faculty',
      title: 'Our Specialist Physicians',
      subtitle: 'Meet our team of board-certified clinicians dedicated to providing empathetic, evidence-based medical consultations.',
      placeholderNotice: 'Profiles below represent illustrative demo records for appointment scheduling.',
      items: [
        {
          id: 'doc-1',
          name: 'Dr. Sarah Al-Mansouri (Sample Profile)',
          specialty: 'Consultant Cardiologist',
          department: 'Cardiology Department',
          qualification: 'MBBCh, MSc Cardiology, Certified Cardiac Specialist',
          experienceBadge: 'Senior Consultant',
          isPlaceholder: true,
        },
        {
          id: 'doc-2',
          name: 'Dr. Youssef El-Husseini (Sample Profile)',
          specialty: 'Pediatric Specialist',
          department: 'Pediatrics Department',
          qualification: 'MD Pediatrics, Pediatric Intensive Fellow',
          experienceBadge: 'Clinic Lead',
          isPlaceholder: true,
        },
        {
          id: 'doc-3',
          name: 'Dr. Mona Hassan (Sample Profile)',
          specialty: 'Neurology Specialist',
          department: 'Neurology Department',
          qualification: 'PhD Clinical Neurology, Board Certified Neurologist',
          experienceBadge: 'Diagnostic Specialist',
          isPlaceholder: true,
        },
        {
          id: 'doc-4',
          name: 'Dr. Tarek Radwan (Sample Profile)',
          specialty: 'Orthopedic Consultant',
          department: 'Orthopedics & Sports Medicine',
          qualification: 'FRCS, Musculoskeletal Surgery Specialist',
          experienceBadge: 'Consultant Surgeon',
          isPlaceholder: true,
        },
      ],
    },
    whyChooseUs: {
      sectionBadge: 'Patient Advantages',
      title: 'Why Patients Entrust Us with Their Care',
      subtitle: 'We blend high-standard clinical ethics with modern digital convenience for an attentive patient journey.',
      items: [
        {
          id: 'v1',
          title: 'Patient-Centered Clinical Focus',
          description: 'Every treatment pathway is uniquely tailored to the patient’s lifestyle, values, and clinical safety.',
          iconName: 'ShieldCheck',
        },
        {
          id: 'v2',
          title: 'Modern Diagnostic Technologies',
          description: 'Advanced medical testing and precision diagnostics to assist in accurate early detection.',
          iconName: 'Sparkles',
        },
        {
          id: 'v3',
          title: '24/7 Emergency Readiness',
          description: 'Around-the-clock emergency support, trauma triaging, and urgent walk-in clinical preparedness.',
          iconName: 'Clock',
        },
        {
          id: 'v4',
          title: 'Integrated Digital Care System',
          description: 'Book appointments, track queues, verify attendance, and view medical records with one account.',
          iconName: 'Users',
        },
      ],
    },
    contact: {
      sectionBadge: 'Get in Touch',
      title: 'We Are Here When You Need Us',
      subtitle: 'Have inquiries or need help preparing for your consultation? Reach out directly to our patient support desk.',
      cards: {
        emergency: {
          title: 'Emergency Response',
          desc: 'Immediate clinical dispatch & triage unit',
          value: '+20 2 19999',
        },
        phone: {
          title: 'Outpatient Appointments',
          desc: 'Direct booking & reschedule support',
          value: '+20 2 3345 6789',
        },
        email: {
          title: 'Patient Inquiries',
          desc: 'General information & administrative queries',
          value: 'care@pulsecare-hospital.example',
        },
        hours: {
          title: 'Clinic Hours',
          desc: 'Specialty outpatient consultations',
          value: 'Daily: 8:00 AM – 10:00 PM',
        },
      },
      form: {
        title: 'Send a Message to Patient Services',
        subtitle: 'Fill out this inquiry form and our admissions desk will follow up.',
        nameLabel: 'Your Full Name',
        namePlaceholder: 'e.g. John Smith',
        emailLabel: 'Email Address',
        emailPlaceholder: 'e.g. john@example.com',
        subjectLabel: 'Subject / Department',
        subjectPlaceholder: 'e.g. Question regarding cardiology appointment',
        messageLabel: 'Your Message',
        messagePlaceholder: 'Please describe your general inquiry (do not include sensitive medical history)...',
        submitBtn: 'Send Inquiry (Demo)',
        notice: 'Note: This public contact form is a front-end demonstration interface. For urgent medical emergencies, call the 24/7 hotline directly.',
        submittedNotice: 'Thank you for your message! This inquiry form is simulated for demonstration.',
      },
      map: {
        title: 'Location & Campus Map',
        subtitle: 'Plot 42 Medical District, New Cairo (Accessible via South 90th Rd)',
        placeholderNotice: 'Interactive hospital campus map and transportation directions.',
      },
    },
    aboutPage: {
      metaTitle: 'About PulseCare Hospital | Compassionate Clinical Excellence',
      metaDescription: 'Learn about our hospital history, medical mission, clinical values, and how our digital patient management system streamlines your care.',
      heroBadge: 'About Our Institution',
      headline: 'Built with Compassion, Driven by Medical Excellence',
      subtitle: 'Founded to deliver modern, dignified healthcare where clinical skill meets digital efficiency for patients and their families.',
      storyTitle: 'Our Story & Foundation',
      storyParagraphs: [
        'PulseCare Hospital was established with a singular objective: to build a medical environment where patients are treated with unwavering dignity and where physicians are empowered with modern diagnostic tools.',
        'From our early days as a specialized community clinic to becoming a multi-specialty healthcare institution, we have continually prioritized patient safety, evidence-based practices, and transparent communication.',
        'Today, our digital healthcare system connects patients with outpatient clinics, emergency triaging, and real-time appointment management—ensuring seamless care coordination from first booking to full recovery.',
      ],
      missionVisionTitle: 'Strategic Direction',
      missionTitle: 'Our Mission',
      missionText: 'To protect and enhance the health of the communities we serve by providing accessible, ethical, and high-quality clinical healthcare delivered by compassionate medical teams.',
      visionTitle: 'Our Vision',
      visionText: 'To be the most trusted healthcare partner in the region, recognized for compassionate care, clinical innovation, and unified digital health systems.',
      valuesTitle: 'Core Values We Uphold',
      valuesSubtitle: 'The foundational principles guiding every physician, nurse, and staff member at PulseCare.',
      values: [
        {
          title: 'Integrity & Ethics',
          desc: 'We conduct all clinical diagnoses, treatments, and operational communications with complete transparency and moral responsibility.',
        },
        {
          title: 'Empathy in Action',
          desc: 'We listen attentively to patients and their loved ones, providing comforting care that honors each individual’s unique circumstances.',
        },
        {
          title: 'Continuous Quality',
          desc: 'We relentlessly advance our clinical protocols, hygiene standards, and diagnostic technology to uphold top-tier healthcare quality.',
        },
        {
          title: 'Collaborative Care',
          desc: 'Our physicians, nurses, pharmacists, and administrative specialists collaborate closely to support each patient’s full health pathway.',
        },
      ],
      workflowTitle: 'How Our Online System Works',
      workflowSubtitle: 'A smooth, transparent four-step pathway from registration to personalized clinical care.',
      steps: [
        {
          step: '01',
          title: 'Create Your Account',
          description: 'Sign up with your verified email and phone number to safeguard your medical appointment records.',
        },
        {
          step: '02',
          title: 'Verify Email via OTP',
          description: 'Confirm your identity using the secure 6-digit one-time code sent to your registered email address.',
        },
        {
          step: '03',
          title: 'Select Doctor & Book Slot',
          description: 'Browse available specialists, select a convenient date and time slot, and specify your visit reason.',
        },
        {
          step: '04',
          title: 'Attend & Manage Records',
          description: 'Check in on arrival, receive vitals pre-checks, and access digital consultation summaries in your portal.',
        },
      ],
      cta: {
        title: 'Ready to Experience Thoughtful Healthcare?',
        subtitle: 'Schedule your consultation today or explore our dedicated clinics and certified specialists.',
        buttonText: 'Book an Appointment Now',
      },
    },
    footer: {
      aboutText: 'PulseCare Hospital is dedicated to delivering exemplary medical care with compassion, state-of-the-art facilities, and accessible patient booking.',
      quickLinksTitle: 'Navigation',
      servicesTitle: 'Specialties',
      contactTitle: 'Emergency & Contact',
      rightsReserved: 'All rights reserved. PulseCare Hospital Management System.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      placeholderNotice: 'Demonstration medical institution portal. All physician profiles and statistical references are sample placeholders.',
    },
    landingExperience: {
      trustItems: [
        'Instant Online Booking',
        'Verified Clinical Specialists',
        'Encrypted Medical Records',
      ],
      preview: {
        headerTitle: 'Live Clinic Operations',
        liveBadge: 'Real-time Sync',
        doctorName: 'Dr. Sarah Al-Mansour',
        doctorDept: 'Cardiology · Room 204',
        availableBadge: 'Accepting Patients',
        appointmentLabel: 'Next Confirmed Slot',
        appointmentTime: 'Today · 10:30 AM',
        queueLabel: 'Clinic Queue',
        queueValue: 'Token #14 · On Time',
        vitalsLabel: 'Pre-Visit Vitals',
        vitalsValue: 'BP 118/76 · HR 72',
        encryptionNote: 'End-to-end RBAC & HIPAA-aligned audit trail',
      },
      departmentAction: 'Book in this department',
      doctorAction: 'Book Consultation',
      availableLabel: 'Available',
      shiftMorning: 'Morning Shift',
      shiftNight: 'Night Shift',
      roleExperience: {
        badge: 'Built for Everyone in Care',
        title: 'One Unified Platform for Every Role',
        subtitle: 'Tailored portals for patients, physicians, nurses, and hospital administrators — synchronized in real time.',
        tabs: [
          {
            id: 'patients',
            label: 'Patients',
            headline: 'Effortless care from booking to follow-up',
            description: 'Browse verified specialists, reserve slots in seconds, and access your clinical summaries and billing from any device.',
            highlights: [
              { title: 'Instant Appointment Scheduling', detail: 'Real-time slot availability with automated email confirmations and reminders.' },
              { title: 'Digital Prescriptions & Records', detail: 'View visit diagnoses, treatment plans, and recorded vitals anytime.' },
              { title: 'Secure Stripe Checkout', detail: 'Transparent invoices with instant online payment or reception desk settlement.' },
            ],
            ctaLabel: 'Create Patient Account',
          },
          {
            id: 'doctors',
            label: 'Doctors',
            headline: 'Focused clinical workflows with zero clutter',
            description: 'Review nurse-recorded vitals before the patient enters, document consultations, and issue printable prescriptions seamlessly.',
            highlights: [
              { title: 'Smart Daily Schedule', detail: 'Live queue status showing arrived patients and completed pre-visit vitals.' },
              { title: 'Structured Patient Vitals', detail: 'Blood pressure, heart rate, temperature, and triage notes in one view.' },
              { title: 'One-Click Visit Completion', detail: 'Auto-generates billing invoices and printable Rx summaries on checkout.' },
            ],
            ctaLabel: 'Doctor Portal Sign In',
          },
          {
            id: 'staff',
            label: 'Hospital Staff & Admin',
            headline: 'Complete operational visibility across departments',
            description: 'Coordinate walk-in check-ins, nurse vitals queues, revenue reporting, and security audit logs from a unified command center.',
            highlights: [
              { title: 'Live Reception Queue Board', detail: 'Manage walk-ins, online check-ins, and queue numbers without bottlenecks.' },
              { title: 'Billing & Revenue Analytics', detail: 'Track daily revenue, cash/card settlements, and Stripe webhook confirmations.' },
              { title: 'Governance & Audit Trails', detail: 'Strict role-based access control, shift scheduling, and immutable security logs.' },
            ],
            ctaLabel: 'Staff Console Login',
          },
        ],
      },
      finalCta: {
        badge: '24/7 Digital & In-Person Care',
        title: 'Ready to Experience Connected Healthcare?',
        subtitle: 'Create your patient account in under a minute or sign in to access your clinical portal.',
        primaryBtn: 'Get Started Free',
        secondaryBtn: 'Sign In to Portal',
      },
    },
  },
  ar: {
    brand: {
      name: 'مستشفى بالسكير التخصصي',
      tagline: 'رعاية صحية متطورة، رحيمة وتتمحور حول المريض',
      emergencyHotline: '+20 2 19999 (طوارئ 24 ساعة)',
      phone: '+20 2 3345 6789',
      email: 'care@pulsecare-hospital.example',
      address: 'قطعة 42 الحي الطبي، القاهرة الجديدة، مصر',
      workingHours: 'العيادات الخارجية: يومياً 8:00 ص – 10:00 م | الطوارئ: 24/7',
    },
    nav: {
      home: 'الرئيسية',
      about: 'عن المستشفى',
      departments: 'الأقسام الطبية',
      doctors: 'فريق الأطباء',
      contact: 'تواصل معنا',
      login: 'تسجيل الدخول',
      dashboard: 'الانتقال إلى لوحة التحكم',
      bookAppointment: 'حجز موعد',
      menuOpen: 'فتح قائمة التنقل',
      menuClose: 'إغلاق القائمة',
      languageToggle: 'English',
    },
    hero: {
      badge: 'منظومة الرعاية الصحية الشاملة',
      headline: 'ملتزمون بصحتكم، موجهون بأعلى معايير التميز الطبي',
      tagline: 'رعاية طبية فائقة، تشخيصات دقيقة، وحجز إلكتروني سريع مع نخبة من الأطباء والاستشاريين المعتمدين.',
      ctaPrimary: 'حجز موعد طبي',
      ctaSecondary: 'بوابة المرضى',
      disclaimer: 'أطباء واستشاريون معتمدون لتقديم رعاية متكاملة لك ولأفراد عائلتك.',
    },
    aboutSummary: {
      sectionBadge: 'التزامنا الطبي',
      title: 'صرح حديث للاستشفاء والابتكار الطبي المتقدم',
      missionTitle: 'رسالتنا',
      missionText: 'تقديم رعاية طبية شاملة وإنسانية تتسم بأعلى معايير الجودة ويسهل الوصول إليها لتعزيز صحة وسلامة المجتمع.',
      visionTitle: 'رؤيتنا',
      visionText: 'أن نكون الخيار الأكثر ثقة في الرعاية الصحية من خلال الابتكار المستمر والطب الأخلاقي والخدمات الرقمية المتكاملة.',
      learnMoreBtn: 'اقرأ قصة المستشفى وقيمنا',
    },
    departments: {
      sectionBadge: 'التخصصات السريرية',
      title: 'أقسام طبية متكاملة لخدمتكم',
      subtitle: 'عياداتنا التخصصية مجهزة لتقديم أدق الفحوصات التشخيصية والعلاجية وبرامج التعافي المستمر.',
      placeholderNotice: 'تخصصات طبية توضيحية لغرض استعراض النظام.',
      items: [
        {
          id: 'cardiology',
          name: 'أمراض القلب والأوعية الدموية',
          description: 'فحوصات غير جراحية، متابعة ضغط الدم، ورعاية اضطرابات نبضات القلب.',
          iconName: 'Heart',
          badge: 'مركز القلب',
        },
        {
          id: 'neurology',
          name: 'المخ والأعصاب',
          description: 'تشخيص دقيق لاضطرابات الجهاز العصبي والصداع المزمن والحالات العصبية.',
          iconName: 'Brain',
          badge: 'صحة الجهاز العصبي',
        },
        {
          id: 'pediatrics',
          name: 'طب الأطفال ورعاية حديثي الولادة',
          description: 'متابعة النمو والتطعيمات ورعاية الأمراض الحادة والمزمنة للأطفال.',
          iconName: 'Baby',
          badge: 'صحة الطفل',
        },
        {
          id: 'orthopedics',
          name: 'جراحة العظام والمفاصل',
          description: 'علاج آلام المفاصل، إصابات الملاعب، وبرامج استعادة الحركة.',
          iconName: 'Bone',
          badge: 'عيادة الحركة',
        },
        {
          id: 'ophthalmology',
          name: 'طب وجراحة العيون',
          description: 'قياسات دقيقة للإبصار، فحص الشبكية، والرعاية الوقائية للعين.',
          iconName: 'Eye',
          badge: 'رعاية الإبصار',
        },
        {
          id: 'dental',
          name: 'طب وجراحة الأسنان',
          description: 'تنظيف وتجميل الأسنان، الحشوات التجميلية، وعلاج اللثة الوقائي.',
          iconName: 'Smile',
          badge: 'عيادة الأسنان',
        },
      ],
    },
    doctors: {
      sectionBadge: 'الكادر الطبي',
      title: 'نخبة من الاستشاريين والأخصائيين',
      subtitle: 'أطباء معتمدون يكرسون خبراتهم لتقديم مشورات طبية قائمة على الأدلة وبكل تعاطف واهتمام.',
      placeholderNotice: 'البيانات المعروضة أدناه هي نماذج تمثيلية توضيحية لجدولة المواعيد.',
      items: [
        {
          id: 'doc-1',
          name: 'د. سارة المنصوري (نموذج توضيحي)',
          specialty: 'استشارية أمراض القلب',
          department: 'قسم القلب والأوعية',
          qualification: 'دكتوراه أمراض القلب، زمالة قسطرة القلب التشخيصية',
          experienceBadge: 'استشارية أولى',
          isPlaceholder: true,
        },
        {
          id: 'doc-2',
          name: 'د. يوسف الحسيني (نموذج توضيحي)',
          specialty: 'أخصائي طب الأطفال',
          department: 'قسم طب الأطفال',
          qualification: 'ماجستير طب الأطفال وحديثي الولادة',
          experienceBadge: 'رئيس العيادة',
          isPlaceholder: true,
        },
        {
          id: 'doc-3',
          name: 'د. منى حسن (نموذج توضيحي)',
          specialty: 'أخصائية المخ والأعصاب',
          department: 'قسم الأمراض العصبية',
          qualification: 'دكتوراه الطب العصبي الإكلينيكي',
          experienceBadge: 'أخصائية تشخيص',
          isPlaceholder: true,
        },
        {
          id: 'doc-4',
          name: 'د. طارق رضوان (نموذج توضيحي)',
          specialty: 'استشاري جراحة العظام',
          department: 'قسم العظام وإصابات الملاعب',
          qualification: 'زمالة الكلية الملكية للجراحين',
          experienceBadge: 'استشاري جراحة',
          isPlaceholder: true,
        },
      ],
    },
    whyChooseUs: {
      sectionBadge: 'مزايا الرعاية',
      title: 'لماذا يختار المرضى مستشفانا؟',
      subtitle: 'نجمع بين القيم الطبية الأصيلة والتقنيات الرقمية المتقدمة لرحلة علاجية مريحة.',
      items: [
        {
          id: 'v1',
          title: 'رعاية ترتكز على المريض',
          description: 'خطط علاجية مخصصة تناسب ظروف كل مريض الصحية والشخصية بأعلى معايير الأمان.',
          iconName: 'ShieldCheck',
        },
        {
          id: 'v2',
          title: 'أجهزة تشخيصية حديثة',
          description: 'معدات متطورة تعين فريقنا على الكشف المبكر والتشخيص الدقيق بأعلى كفاءة.',
          iconName: 'Sparkles',
        },
        {
          id: 'v3',
          title: 'جاهزية طوارئ على مدار الساعة',
          description: 'وحدة طوارئ واستقبال مجهزة 24/7 للتعامل الفوري مع مختلف الحالات الحرجة.',
          iconName: 'Clock',
        },
        {
          id: 'v4',
          title: 'منظومة إلكترونية موحدة',
          description: 'حجز المواعيد، متابعة طوابير الانتظار، واستعراض التقارير الطبية من حسابك الشخصي.',
          iconName: 'Users',
        },
      ],
    },
    contact: {
      sectionBadge: 'تواصل معنا',
      title: 'نحن هنا لخدمتك دائماً',
      subtitle: 'لديك استفسار أو ترغب في الترتيب لزيارتك الطبية؟ فريق خدمة المرضى في انتظارك.',
      cards: {
        emergency: {
          title: 'طوارئ المستشفى',
          desc: 'استقبال فوري على مدار الساعة',
          value: '+20 2 19999',
        },
        phone: {
          title: 'حجز واستعلام العيادات',
          desc: 'تنسيق مواعيد العيادات الخارجية',
          value: '+20 2 3345 6789',
        },
        email: {
          title: 'البريد الإلكتروني',
          desc: 'للاستفسارات العامة والملاحظات',
          value: 'care@pulsecare-hospital.example',
        },
        hours: {
          title: 'ساعات العمل',
          desc: 'مواعيد عمل العيادات الخارجية',
          value: 'يومياً: 8:00 صباحاً – 10:00 مساءً',
        },
      },
      form: {
        title: 'أرسل استفسارك لفريق رعاية المرضى',
        subtitle: 'أدخل بياناتك وسيتم التواصل معك من قبل موظف خدمة المرضى.',
        nameLabel: 'الاسم بالكامل',
        namePlaceholder: 'مثال: أحمد محمد',
        emailLabel: 'البريد الإلكتروني',
        emailPlaceholder: 'مثال: ahmed@example.com',
        subjectLabel: 'موضوع الاستفسار / التخصص',
        subjectPlaceholder: 'مثال: استفسار حول حجز عيادة القلب',
        messageLabel: 'رسالتك',
        messagePlaceholder: 'يرجى كتابة استفسارك العام (يرجى عدم تضمين بيانات طبية حساسة)...',
        submitBtn: 'إرسال الاستفسار (تجريبي)',
        notice: 'تنبيه: هذا النموذج مخصص للعرض التوضيحي. في الحالات الطارئة يرجى الاتصال فوراً برقم الطوارئ.',
        submittedNotice: 'شكراً لتواصلك! تم محاكاة إرسال الرسالة لأغراض العرض التوضيحي.',
      },
      map: {
        title: 'موقع المستشفى والوصول',
        subtitle: 'قطعة 42 الحي الطبي، القاهرة الجديدة (سهولة الوصول من شارع التسعين الجنوبي)',
        placeholderNotice: 'خريطة تفاعلية توضيحية لموقع المستشفى ومسارات الوصول.',
      },
    },
    aboutPage: {
      metaTitle: 'عن مستشفى بالسكير | التميز الطبي والرعاية الإنسانية',
      metaDescription: 'تعرف على قصة تأسيس مستشفى بالسكير، رسالتنا ورؤيتنا وقيمنا، وكيف يسهل نظامنا الإلكتروني إدارة مواعيدك الطبية.',
      heroBadge: 'عن صرحنا الطبي',
      headline: 'تأسسنا بالإنسانية، ونمضي بالتميز الطبي',
      subtitle: 'هدفنا توفير بيئة طبية كريمة تجمع بين الكفاءة السريرية المرموقة وتيسير الخدمات عبر المنظومة الرقمية.',
      storyTitle: 'قصتنا ومسيرة التأسيس',
      storyParagraphs: [
        'انطلق مستشفى بالسكير التخصصي برؤية واضحة: إرساء بيئة رعاية صحية ينال فيها كل مريض العناية بأقصى درجات الاحترام والاهتمام، مع دعم أطبائنا بأحدث الإمكانيات التشخيصية.',
        'من بداياتنا الأولى إلى أن أصبحنا صرحاً طبياً متعدّد التخصصات، ظل تركيزنا منصباً على سلامة المريض، الممارسات الطبية المبنية على البراهين، والتواصل الشفاف مع عائلاتنا الكريمة.',
        'اليوم، يربط نظامنا الرقمي المتكامل بين المريض والعيادات التخصصية، وغرف التمريض، والطوارئ، مع توفير تجربة حجز ومتابعة سهلة وفعالة تمتد من الحجز الأول حتى الشفاء التام.',
      ],
      missionVisionTitle: 'التوجه الاستراتيجي',
      missionTitle: 'رسالتنا',
      missionText: 'حماية وتعزيز صحة المجتمع الذي نتشرف بخدمته عبر رعاية سريرية أخلاقية متميزة يقدمها فريق طبي مؤهل ومخلص.',
      visionTitle: 'رؤيتنا',
      visionText: 'أن نكون الوجهة الطبية الأكثر ثقة وإلهاماً في المنطقة من خلال الجودة العالية، المعاملة الإنسانية، وحلول الصحة الرقمية.',
      valuesTitle: 'قيمنا الجوهرية',
      valuesSubtitle: 'المبادئ الراسخة التي تحكم تصرفات كل طبيب وممرض وموظف في مستشفى بالسكير.',
      values: [
        {
          title: 'النزاهة والأمانة الطبية',
          desc: 'نلتزم بالشفافية الكاملة والأخلاقيات المهنية في كل تشخيص وإجراء وعلاج.',
        },
        {
          title: 'التعاطف والرعاية الإنسانية',
          desc: 'نستمع باهتمام ونقدم رعاية صادقة تحترم مشاعر المريض وظروفه الخاصة.',
        },
        {
          title: 'الجودة والتطوير المستمر',
          desc: 'نطور بروتوكولاتنا السريرية وتقنياتنا الطبية بصفة دائمة لمواكبة أحدث المعايير الدولية.',
        },
        {
          title: 'العمل الجماعي المتكامل',
          desc: 'يتعاون أطباؤنا وطاقم التمريض والصيادلة لتقديم خطة علاجية منسجمة متكاملة الأركان.',
        },
      ],
      workflowTitle: 'كيف تعمل منظومتنا الرقمية؟',
      workflowSubtitle: 'خطوات بسيطة وواضحة لتسهيل رحلتك العلاجية من التسجيل حتى الكشف.',
      steps: [
        {
          step: '٠١',
          title: 'إنشاء الحساب',
          description: 'سجل بريدك الإلكتروني ورقم هاتفك لربط وحفظ مواعيدك وسجلاتك الطبية بأمان.',
        },
        {
          step: '٠٢',
          title: 'تأكيد الحساب عبر OTP',
          description: 'أدخل رمز التحقق المكون من 6 أرقام المرسل لبريدك الإلكتروني لضمان أمان حسابك.',
        },
        {
          step: '٠٣',
          title: 'اختيار الطبيب والموعد',
          description: 'تصفح التخصصات المتاحة، اختر الطبيب المناسب، وحدد التوقيت الملائم لك.',
        },
        {
          step: '٠٤',
          title: 'حضور الكشف ومتابعة السجلات',
          description: 'سجل وصولك في الاستقبال، خض الفحص الأولي للعلامات الحيوية، واطّلع على تقاريرك في البوابة.',
        },
      ],
      cta: {
        title: 'جاهزون لتقديم أرقى مستويات الرعاية الطبية لك ولعائلتك',
        subtitle: 'احجز موعد استشارتك الآن وتعرف على أقسامنا وكادرنا الطبي المتميز.',
        buttonText: 'احجز موعدك الطبي الآن',
      },
    },
    footer: {
      aboutText: 'مستشفى بالسكير مكرس لتقديم رعاية طبية رحيمة وفق أحدث المعايير العلمية مع سهولة الحجز والمتابعة الرقمية.',
      quickLinksTitle: 'روابط هامة',
      servicesTitle: 'الأقسام الطبية',
      contactTitle: 'الطوارئ والتواصل',
      rightsReserved: 'جميع الحقوق محفوظة. نظام إدارة مستشفى بالسكير.',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الاستخدام',
      placeholderNotice: 'بوابة إلكترونية توضيحية لمؤسسة صحية. كافة الأسماء الطبية والبيانات هي نماذج تمثيلية.',
    },
    landingExperience: {
      trustItems: [
        'حجز فوري ومباشر',
        'استشاريون وأطباء معتمدون',
        'سجلات طبية مؤمنة بالكامل',
      ],
      preview: {
        headerTitle: 'متابعة العيادة المباشرة',
        liveBadge: 'تحديث لحظي',
        doctorName: 'د. سارة المنصور',
        doctorDept: 'أمراض القلب · عيادة ٢٠٤',
        availableBadge: 'متاح للاستقبال',
        appointmentLabel: 'الموعد المؤكد القادم',
        appointmentTime: 'اليوم · ١٠:٣٠ صباحاً',
        queueLabel: 'دور العيادة',
        queueValue: 'رقم ١٤ · في الموعد',
        vitalsLabel: 'العلامات الحيوية',
        vitalsValue: 'الضغط 118/76 · النبض 72',
        encryptionNote: 'حماية صلاحيات دقيقة وسجل تدقيق أمني متكامل',
      },
      departmentAction: 'احجز في هذا القسم',
      doctorAction: 'احجز استشارة',
      availableLabel: 'متاح',
      shiftMorning: 'الفترة الصباحية',
      shiftNight: 'الفترة المسائية',
      roleExperience: {
        badge: 'مصمم لكل أطراف الرعاية الصحية',
        title: 'منصة واحدة متكاملة لكل دور طبي وإداري',
        subtitle: 'بوابات مخصصة للمرضى والأطباء والتمريض وإدارة المستشفى — مترابطة لحظياً دون تعقيد.',
        tabs: [
          {
            id: 'patients',
            label: 'المرضى',
            headline: 'تجربة علاجية سلسة من الحجز حتى المتابعة',
            description: 'تصفح الأطباء المعتمدين، احجز موعدك في ثوانٍ، واطّلع على وصفاتك الطبية وفواتيرك من أي مكان.',
            highlights: [
              { title: 'حجز مواعيد فوري', detail: 'عرض المواعيد المتاحة لحظياً مع تأكيدات فورية عبر البريد الإلكتروني.' },
              { title: 'سجلات ووصفات رقمية', detail: 'استعرض التشخيصات وخطط العلاج والعلامات الحيوية المسجلة في أي وقت.' },
              { title: 'دفع إلكتروني آمن', detail: 'فواتير واضحة مع خيار الدفع الإلكتروني عبر Stripe أو الدفع في الاستقبال.' },
            ],
            ctaLabel: 'إنشاء حساب مريض',
          },
          {
            id: 'doctors',
            label: 'الأطباء',
            headline: 'مسار عمل سريري منظم وواضح',
            description: 'راجع العلامات الحيوية المسجلة من التمريض قبل دخول المريض، وسجل التشخيص والوصفة الطبية بسهولة.',
            highlights: [
              { title: 'جدول يومي ذكي', detail: 'متابعة لحظية لحالة حضور المرضى واكتمال الفحص التمريضي المسبق.' },
              { title: 'علامات حيوية متكاملة', detail: 'قراءات الضغط والنبض والحرارة وملاحظات الفرز في شاشة واحدة.' },
              { title: 'إتمام الزيارة بنقرة واحدة', detail: 'إنشاء الفاتورة تلقائياً وتجهيز ملخص الوصفة الطبية للطباعة.' },
            ],
            ctaLabel: 'دخول بوابة الأطباء',
          },
          {
            id: 'staff',
            label: 'الطاقم والإدارة',
            headline: 'رؤية تشغيلية شاملة لجميع الأقسام',
            description: 'أدر استقبال الحالات المباشرة، قوائم التمريض، تقارير الإيرادات، وسجلات الأمان من لوحة تحكم موحدة.',
            highlights: [
              { title: 'لوحة الدور المباشرة للاستقبال', detail: 'تسجيل الحالات الفورية وتأكيد حضور حجوزات التطبيق دون ازدحام.' },
              { title: 'الفوترة وتقارير الإيرادات', detail: 'متابعة المدفوعات النقدية والإلكترونية وتقارير الإيرادات اليومية.' },
              { title: 'الحوكمة وسجلات الأمان', detail: 'صلاحيات دقيقة حسب الدور، إدارة المناوبات، وسجل تدقيق أمني شامل.' },
            ],
            ctaLabel: 'دخول لوحة الإدارة والطاقم',
          },
        ],
      },
      finalCta: {
        badge: 'رعاية رقمية وحضورية على مدار الساعة',
        title: 'هل أنت مستعد لتجربة رعاية صحية مترابطة؟',
        subtitle: 'أنشئ حسابك كمريض خلال أقل من دقيقة أو سجّل الدخول للوصول إلى بوابتك الطبية.',
        primaryBtn: 'ابدأ الآن مجاناً',
        secondaryBtn: 'تسجيل الدخول',
      },
    },
  },
};
