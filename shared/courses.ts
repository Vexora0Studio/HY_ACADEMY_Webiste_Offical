export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
}

export interface AcademyCourse {
  id: string;
  title: string;
  subtitle: string;
  track: "tactical" | "creative";
  trackLabel: string;
  level: string;
  totalHours: number;
  xp: number;
  href: string;
  lessons: CourseLesson[];
}

export const ACADEMY_COURSES: AcademyCourse[] = [
  {
    id: "pubg-aim-recoil",
    title: "احتراف التصويب والتحكم بالارتداد",
    subtitle: "Aim & Recoil Mastery",
    track: "tactical",
    trackLabel: "التكتيك والقيادة",
    level: "أساسي إلى متقدم",
    totalHours: 4,
    xp: 300,
    href: "/analysis",
    lessons: [
      { id: "sens-tuning", title: "ضبط حساسية الكاميرا وADS بدقة", duration: "35 د" },
      { id: "gyro-control", title: "إتقان الجيروسكوب وتثبيت السكوبات", duration: "45 د" },
      { id: "spray-transfer", title: "تبديل الأهداف السريع (Spray Transfer)", duration: "40 د" },
      { id: "headshot-crosshair", title: "تثبيت مستوى الرأس (Crosshair Placement)", duration: "40 د" },
      { id: "recoil-drills", title: "تمارين الميدان اليومية للأيم الثابت", duration: "40 د" },
      { id: "live-aim-test", title: "تقييم عملي على الأهداف المتحركة", duration: "40 د" },
    ],
  },
  {
    id: "zone-rotations-igl",
    title: "تكتيكات تدوير الزون وقيادة السكواد",
    subtitle: "Zone Rotations & IGL",
    track: "tactical",
    trackLabel: "التكتيك والقيادة",
    level: "متقدم",
    totalHours: 5.5,
    xp: 450,
    href: "/pricing",
    lessons: [
      { id: "flight-path", title: "قراءة مسار الطائرة وتوزيع الهبوط", duration: "45 د" },
      { id: "early-rotation", title: "توقيت الانتقال المبكر لمركز الدائرة", duration: "45 د" },
      { id: "compound-hold", title: "تأمين المباني والسيطرة على المرتفعات", duration: "50 د" },
      { id: "smoke-wall", title: "بناء الجدران الدخانية في الدوائر الأخيرة", duration: "40 د" },
      { id: "squad-comms", title: "لغة التواصل السريع واتخاذ القرار (IGL)", duration: "45 د" },
      { id: "third-party", title: "إدارة الاشتباكات الثلاثية وتجنب الغدر", duration: "45 د" },
      { id: "endgame-4v4", title: "تكتيكات حسم آخر 3 دوائر في البطولات", duration: "60 د" },
    ],
  },
  {
    id: "close-combat-1v1",
    title: "مناورات الاشتباك القريب وحسم 1v1",
    subtitle: "Close-Range Combat",
    track: "tactical",
    trackLabel: "التكتيك والقيادة",
    level: "متوسط",
    totalHours: 3.5,
    xp: 250,
    href: "/pricing",
    lessons: [
      { id: "jiggle-peeking", title: "حركة التموج والانحناء الخاطف (Jiggle & Peek)", duration: "40 د" },
      { id: "crouch-dropshot", title: "الجلوس التكتيكي وتشتيت مساعد التصويب", duration: "40 د" },
      { id: "prefire-angles", title: "التوقع المسبق وإطلاق النار قبل الظهور", duration: "45 د" },
      { id: "utility-push", title: "استخدام القنابل الصوتية والمولوتوف للاقتحام", duration: "45 د" },
      { id: "clutch-scenarios", title: "سيناريوهات 1v2 و 1v3 داخل المباني", duration: "40 د" },
    ],
  },
  {
    id: "tactical-vod-analysis",
    title: "تحليل المباريات وقراءة الأخطاء التكتيكية",
    subtitle: "VOD & Tactical Analysis",
    track: "creative",
    trackLabel: "التحليل والإبداع التقني",
    level: "متوسط",
    totalHours: 4,
    xp: 350,
    href: "/analysis",
    lessons: [
      { id: "vod-review-method", title: "منهجية مراجعة لقطات اللعب بعد الخسارة", duration: "40 د" },
      { id: "positioning-audit", title: "تحليل زوايا التمركز وكشف الثغرات", duration: "40 د" },
      { id: "metrics-kd-damage", title: "قراءة مؤشرات K/D والضرر ونسبة البقاء", duration: "40 د" },
      { id: "self-training-board", title: "رسم الخطط على السبورة التكتيكية", duration: "40 د" },
      { id: "ai-coach-prompts", title: "استخدام المساعد الذكي لتقييم اللقطات", duration: "40 د" },
      { id: "weekly-report", title: "إعداد خطة تحسين أسبوعية متكاملة", duration: "40 د" },
    ],
  },
  {
    id: "esports-montage-vfx",
    title: "صناعة المونتاج السينمائي والمؤثرات 3D",
    subtitle: "Cinematics & VFX Montage",
    track: "creative",
    trackLabel: "التحليل والإبداع التقني",
    level: "احترافي",
    totalHours: 6,
    xp: 400,
    href: "/montage",
    lessons: [
      { id: "beat-sync", title: "المزامنة الصوتية الدقيقة مع اللقطات (Beat Sync)", duration: "50 د" },
      { id: "velocity-flow", title: "إيقاع السرعة والتدفق البصري (Velocity)", duration: "55 د" },
      { id: "color-grading", title: "تصحيح الألوان السينمائي وبناء الهوية", duration: "50 د" },
      { id: "3d-camera-tracking", title: "تتبع الكاميرا ثلاثي الأبعاد والانتقالات", duration: "60 د" },
      { id: "sound-design-3d", title: "الهندسة الصوتية العميقة ومؤثرات الأسلحة", duration: "50 د" },
      { id: "render-4k", title: "إعدادات التصدير فائق الدقة 4K للمنصات", duration: "35 د" },
    ],
  },
  {
    id: "esports-web-systems",
    title: "أساسيات تطوير منصات الرياضات الإلكترونية",
    subtitle: "eSports Web & Tools",
    track: "creative",
    trackLabel: "التحليل والإبداع التقني",
    level: "تخصصي",
    totalHours: 4.5,
    xp: 300,
    href: "/services",
    lessons: [
      { id: "ui-esports", title: "تصميم واجهات اللاعبين والبطولات الحديثة", duration: "55 د" },
      { id: "tournament-brackets", title: "هيكلة جداول المنافسات ونظام النقاط", duration: "55 د" },
      { id: "performance-web", title: "تحسين سرعة الاستجابة وتجربة الجوال", duration: "50 د" },
      { id: "auth-security", title: "تأمين حسابات الأعضاء وصلاحيات الفرق", duration: "55 د" },
      { id: "launch-checklist", title: "اختبار المنصة والإطلاق النهائي", duration: "55 د" },
    ],
  },
];

export const TOTAL_ACADEMY_LESSONS = ACADEMY_COURSES.reduce(
  (sum, course) => sum + course.lessons.length,
  0
);

export const TOTAL_ACADEMY_XP = ACADEMY_COURSES.reduce(
  (sum, course) => sum + course.xp,
  0
);
