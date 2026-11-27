import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Flame,
  Gamepad2,
  LogOut,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  Target,
  Trophy,
  User as UserIcon,
} from "lucide-react";
import { useAuth, UserAccountSettings } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { ADMIN_EMAILS } from "@shared/schema";
import {
  ACADEMY_COURSES,
  AcademyCourse,
  TOTAL_ACADEMY_LESSONS,
  TOTAL_ACADEMY_XP,
} from "@shared/courses";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tilt3DCard } from "@/components/Tilt3DCard";

type ProfileTab = "progress" | "courses" | "settings";
type CourseFilter = "all" | "completed" | "in_progress";

interface SavedPubgCalibration {
  generalSens?: number;
  adsSens?: number;
  gyroSens?: number;
  fingersPlay?: string;
  deviceType?: "phone" | "tablet" | "pc";
  updatedAt?: string;
}

const ROLE_OPTIONS: { value: UserAccountSettings["preferredRole"]; label: string }[] = [
  { value: "IGL", label: "قائد ميداني (IGL)" },
  { value: "Fragger", label: "مهاجم أول (Fragger)" },
  { value: "Sniper", label: "قناص (Sniper)" },
  { value: "Support", label: "دعم تكتيكي (Support)" },
  { value: "Creator", label: "صانع محتوى ومونتاج" },
];

const DEVICE_OPTIONS: { value: UserAccountSettings["preferredDevice"]; label: string }[] = [
  { value: "phone", label: "هاتف (Mobile)" },
  { value: "tablet", label: "جهاز لوحي (iPad / Tablet)" },
  { value: "pc", label: "حاسوب / محاكي (PC)" },
];

function formatDateAr(iso?: string): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Profile() {
  const {
    user,
    userProfile,
    updateUserProfile,
    replayWelcomeExperience,
    logout,
  } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<ProfileTab>("progress");
  const [courseFilter, setCourseFilter] = useState<CourseFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(
    ACADEMY_COURSES[0]?.id ?? null
  );
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Account settings form state
  const [displayName, setDisplayName] = useState("");
  const [gamingTag, setGamingTag] = useState("");
  const [preferredRole, setPreferredRole] =
    useState<UserAccountSettings["preferredRole"]>("IGL");
  const [preferredDevice, setPreferredDevice] =
    useState<UserAccountSettings["preferredDevice"]>("phone");
  const [bio, setBio] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [trainingReminders, setTrainingReminders] = useState(true);
  const [showReturningWelcome, setShowReturningWelcome] = useState(true);

  const [pubgCalibration, setPubgCalibration] = useState<SavedPubgCalibration | null>(null);

  // Hydrate form state whenever userProfile updates
  useEffect(() => {
    const resolvedName =
      userProfile?.displayName ||
      user?.displayName ||
      (user?.email ? user.email.split("@")[0] : "");
    setDisplayName(resolvedName);
    setGamingTag(userProfile?.settings?.gamingTag || "");
    setPreferredRole(userProfile?.settings?.preferredRole || "IGL");
    setPreferredDevice(userProfile?.settings?.preferredDevice || "phone");
    setBio(userProfile?.settings?.bio || "");
    setEmailNotifications(userProfile?.settings?.emailNotifications ?? true);
    setTrainingReminders(userProfile?.settings?.trainingReminders ?? true);
    setShowReturningWelcome(userProfile?.settings?.showReturningWelcome ?? true);
  }, [userProfile, user]);

  // Read optional PUBG calibration saved via Analysis page
  useEffect(() => {
    if (!user) return;
    try {
      const raw = localStorage.getItem(`pubg_settings_${user.uid}`);
      if (raw) {
        setPubgCalibration(JSON.parse(raw));
      } else {
        setPubgCalibration(null);
      }
    } catch {
      setPubgCalibration(null);
    }
  }, [user]);

  const completedCoursesSet = useMemo(
    () => new Set(userProfile?.completedCourses || []),
    [userProfile?.completedCourses]
  );

  const completedLessonsSet = useMemo(
    () => new Set(userProfile?.completedLessons || []),
    [userProfile?.completedLessons]
  );

  const metrics = useMemo(() => {
    let completedLessonsCount = 0;
    let earnedXp = 0;
    let completedHours = 0;
    let tacticalDone = 0;
    let tacticalTotal = 0;
    let creativeDone = 0;
    let creativeTotal = 0;

    for (const course of ACADEMY_COURSES) {
      const courseLessonsTotal = course.lessons.length;
      const doneInCourse = course.lessons.filter(
        (lesson) =>
          completedCoursesSet.has(course.id) ||
          completedLessonsSet.has(`${course.id}:${lesson.id}`)
      ).length;

      completedLessonsCount += doneInCourse;

      if (course.track === "tactical") {
        tacticalTotal += courseLessonsTotal;
        tacticalDone += doneInCourse;
      } else {
        creativeTotal += courseLessonsTotal;
        creativeDone += doneInCourse;
      }

      if (completedCoursesSet.has(course.id) || doneInCourse === courseLessonsTotal) {
        earnedXp += course.xp;
        completedHours += course.totalHours;
      } else if (doneInCourse > 0) {
        earnedXp += Math.round((doneInCourse / courseLessonsTotal) * course.xp);
        completedHours +=
          Math.round(((doneInCourse / courseLessonsTotal) * course.totalHours) * 10) / 10;
      }
    }

    const overallPercent =
      TOTAL_ACADEMY_LESSONS > 0
        ? Math.round((completedLessonsCount / TOTAL_ACADEMY_LESSONS) * 100)
        : 0;

    const tacticalPercent =
      tacticalTotal > 0 ? Math.round((tacticalDone / tacticalTotal) * 100) : 0;
    const creativePercent =
      creativeTotal > 0 ? Math.round((creativeDone / creativeTotal) * 100) : 0;

    const level = Math.max(1, Math.floor(earnedXp / 350) + 1);

    return {
      completedCoursesCount: completedCoursesSet.size,
      totalCourses: ACADEMY_COURSES.length,
      completedLessonsCount,
      overallPercent,
      earnedXp,
      completedHours: Math.round(completedHours * 10) / 10,
      tacticalPercent,
      tacticalDone,
      tacticalTotal,
      creativePercent,
      creativeDone,
      creativeTotal,
      level,
    };
  }, [completedCoursesSet, completedLessonsSet]);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ACADEMY_COURSES.filter((course) => {
      const doneCount = course.lessons.filter(
        (l) =>
          completedCoursesSet.has(course.id) ||
          completedLessonsSet.has(`${course.id}:${l.id}`)
      ).length;
      const isCompleted =
        completedCoursesSet.has(course.id) || doneCount === course.lessons.length;

      if (courseFilter === "completed" && !isCompleted) return false;
      if (courseFilter === "in_progress" && isCompleted) return false;

      if (!query) return true;
      return (
        course.title.toLowerCase().includes(query) ||
        course.subtitle.toLowerCase().includes(query) ||
        course.trackLabel.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, courseFilter, completedCoursesSet, completedLessonsSet]);

  const completedCoursesList = useMemo(
    () =>
      ACADEMY_COURSES.filter((course) => {
        const doneCount = course.lessons.filter(
          (l) =>
            completedCoursesSet.has(course.id) ||
            completedLessonsSet.has(`${course.id}:${l.id}`)
        ).length;
        return completedCoursesSet.has(course.id) || doneCount === course.lessons.length;
      }),
    [completedCoursesSet, completedLessonsSet]
  );

  const getCourseProgress = (course: AcademyCourse) => {
    const doneCount = course.lessons.filter(
      (l) =>
        completedCoursesSet.has(course.id) ||
        completedLessonsSet.has(`${course.id}:${l.id}`)
    ).length;
    const isCompleted =
      completedCoursesSet.has(course.id) || doneCount === course.lessons.length;
    const percent = Math.round((doneCount / course.lessons.length) * 100);
    return { doneCount, isCompleted, percent };
  };

  const handleToggleCourse = async (courseId: string) => {
    if (pendingKey) return;
    setPendingKey(`course:${courseId}`);
    const updated = await updateUserProfile({ toggleCourseId: courseId });
    setPendingKey(null);
    if (updated) {
      const isNowDone = updated.completedCourses?.includes(courseId);
      const course = ACADEMY_COURSES.find((c) => c.id === courseId);
      toast({
        title: isNowDone ? "تم تسجيل إتمام الكورس" : "تم إلغاء إتمام الكورس",
        description: course
          ? isNowDone
            ? `أحسنت! أضفت "${course.title}" (+${course.xp} XP) إلى سجل إنجازاتك.`
            : `تمت إعادة "${course.title}" إلى قائمة التدريب النشطة.`
          : undefined,
      });
    }
  };

  const handleToggleLesson = async (courseId: string, lessonId: string) => {
    const key = `${courseId}:${lessonId}`;
    if (pendingKey) return;
    setPendingKey(`lesson:${key}`);
    await updateUserProfile({ toggleLessonKey: key });
    setPendingKey(null);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast({
        title: "الاسم المعروض مطلوب",
        description: "يرجى كتابة الاسم الذي تود ظهوره في حسابك.",
        variant: "destructive",
      });
      return;
    }

    setIsSavingSettings(true);
    const updated = await updateUserProfile({
      displayName: displayName.trim(),
      settings: {
        gamingTag: gamingTag.trim(),
        preferredRole,
        preferredDevice,
        bio: bio.trim(),
        emailNotifications,
        trainingReminders,
        showReturningWelcome,
      },
    });
    setIsSavingSettings(false);

    if (updated) {
      toast({
        title: "تم حفظ إعدادات الحساب",
        description: "تم تحديث بيانات حسابك وتفضيلاتك في قاعدة البيانات بنجاح.",
      });
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      toast({
        title: "تم نسخ معرف الحساب",
        description: user.uid,
      });
    } catch {
      toast({
        title: "معرف الحساب",
        description: user.uid,
      });
    }
  };

  if (!user) return null;

  const shownName =
    userProfile?.displayName ||
    user.displayName ||
    (user.email ? user.email.split("@")[0] : "عضو");
  const isAdmin = !!(user.email && ADMIN_EMAILS.includes(user.email));
  const roleLabel =
    ROLE_OPTIONS.find((r) => r.value === (userProfile?.settings?.preferredRole || "IGL"))
      ?.label || "قائد ميداني";

  return (
    <div className="min-h-screen bg-black/35 pt-28 pb-20 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Profile Header Overview */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Tilt3DCard
            maxTilt={2.5}
            className="rounded-3xl hy-glass-3d p-6 sm:p-8 border border-white/10"
          >
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
                <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-2 border-primary/40 shadow-[0_0_30px_rgba(34,197,94,0.22)] shrink-0">
                  <AvatarImage src={user.photoURL || ""} alt={shownName} />
                  <AvatarFallback className="bg-primary/15 text-primary text-2xl sm:text-3xl font-black">
                    {shownName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight truncate">
                      {shownName}
                    </h1>
                    {userProfile?.settings?.gamingTag && (
                      <span className="text-sm font-mono text-primary tabular-nums">
                        @{userProfile.settings.gamingTag}
                      </span>
                    )}
                  </div>

                  {userProfile?.settings?.bio && (
                    <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
                      {userProfile.settings.bio}
                    </p>
                  )}

                  {/* Clean metadata line without pill boxes */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-zinc-400 tabular-nums">
                    <span className="text-zinc-300">{user.email}</span>
                    <span aria-hidden="true">·</span>
                    <span>{isAdmin ? "إدارة الأكاديمية" : roleLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>المستوى {metrics.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>عضو منذ {formatDateAr(userProfile?.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{userProfile?.loginCount || 1} زيارات</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("settings")}
                  className="hy-btn-3d border-white/15 bg-black/50 hover:bg-white/10 text-white font-bold gap-2 whitespace-nowrap shrink-0"
                >
                  <Settings className="w-4 h-4 text-primary" />
                  <span>إعدادات الحساب</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => logout()}
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10 font-bold gap-2 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل خروج</span>
                </Button>
              </div>
            </div>
          </Tilt3DCard>
        </motion.div>

        {/* 4 KPI Summary Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            {
              label: "التقدم العام",
              value: `${metrics.overallPercent}%`,
              detail: `${metrics.completedLessonsCount} من ${TOTAL_ACADEMY_LESSONS} درس`,
              icon: Target,
            },
            {
              label: "الكورسات المكتملة",
              value: `${metrics.completedCoursesCount} / ${metrics.totalCourses}`,
              detail: `${metrics.completedHours} ساعة تدريبية`,
              icon: Trophy,
            },
            {
              label: "نقاط الخبرة",
              value: `${metrics.earnedXp}`,
              detail: `من أصل ${TOTAL_ACADEMY_XP} XP`,
              icon: Sparkles,
            },
            {
              label: "المستوى الحالي",
              value: `Lv.${metrics.level}`,
              detail: metrics.overallPercent === 100 ? "مسار مكتمل بالكامل" : "قيد التطور المستمر",
              icon: Award,
            },
          ].map((stat, idx) => (
            <Tilt3DCard
              key={idx}
              maxTilt={5}
              className="rounded-2xl hy-glass-3d p-5 border border-white/10"
            >
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-zinc-400 font-semibold">{stat.label}</p>
                  <p className="text-2xl sm:text-3xl font-black text-white mt-1.5 tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 tabular-nums">{stat.detail}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </motion.div>

        {/* Primary Section Tabs */}
        <div
          role="tablist"
          aria-label="أقسام الملف الشخصي"
          className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-zinc-950/80 border border-white/10 w-full sm:w-fit"
        >
          {[
            { id: "progress" as const, label: "التقدم والمسار التدريبي", icon: Flame },
            { id: "courses" as const, label: "الكورسات المكتملة", icon: BookOpen },
            { id: "settings" as const, label: "إعدادات الحساب", icon: UserIcon },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer flex-1 sm:flex-initial ${
                  active
                    ? "bg-primary text-black shadow-[0_6px_20px_rgba(34,197,94,0.3)]"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PROGRESS & INTERACTIVE CURRICULUM */}
        {activeTab === "progress" && (
          <motion.div
            key="tab-progress"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            {/* Track Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-3xl hy-glass-3d p-6 sm:p-7 border border-white/10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-black text-white">تقدمك في مسارات HY ACADEMY</h2>
                    <p className="text-sm text-zinc-400 mt-1">
                      حدّد الدروس أو الكورسات التي أنجزتها لتحديث مستواك ونقاط الخبرة مباشرة.
                    </p>
                  </div>
                  <span className="text-lg font-black text-primary tabular-nums shrink-0">
                    {metrics.overallPercent}% مكتمل
                  </span>
                </div>

                <Progress value={metrics.overallPercent} className="h-3 bg-white/10" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-white/10">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-white">مسار التكتيك والقيادة</span>
                      <span className="text-primary font-bold tabular-nums">
                        {metrics.tacticalDone} / {metrics.tacticalTotal} · {metrics.tacticalPercent}%
                      </span>
                    </div>
                    <Progress value={metrics.tacticalPercent} className="h-2 bg-white/10" />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-white">مسار التحليل والإبداع التقني</span>
                      <span className="text-primary font-bold tabular-nums">
                        {metrics.creativeDone} / {metrics.creativeTotal} · {metrics.creativePercent}%
                      </span>
                    </div>
                    <Progress value={metrics.creativePercent} className="h-2 bg-white/10" />
                  </div>
                </div>
              </div>

              {/* Saved Analysis Calibration Summary */}
              <div className="rounded-3xl hy-glass-3d p-6 sm:p-7 border border-white/10 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 text-primary text-xs font-bold mb-2">
                    <Sliders className="w-4 h-4" />
                    <span>إعدادات التدريب المحفوظة</span>
                  </div>
                  <h3 className="text-lg font-black text-white">معايرة الحساسية والتحكم</h3>

                  {pubgCalibration ? (
                    <div className="mt-4 space-y-2.5 text-sm border-t border-white/10 pt-4 tabular-nums">
                      <div className="flex justify-between text-zinc-300">
                        <span className="text-zinc-400">الحساسية العامة</span>
                        <span className="font-bold">{pubgCalibration.generalSens ?? "—"}%</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span className="text-zinc-400">حساسية المنظار (ADS)</span>
                        <span className="font-bold">{pubgCalibration.adsSens ?? "—"}%</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span className="text-zinc-400">الجيروسكوب</span>
                        <span className="font-bold">{pubgCalibration.gyroSens ?? "—"}%</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span className="text-zinc-400">أسلوب اللعب</span>
                        <span className="font-bold">{pubgCalibration.fingersPlay || "4"} أصابع</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                      لم تقم بحفظ معايرة الحساسية بعد. يمكنك ضبط حساسية السكوبات والجيروسكوب من صفحة التحليل.
                    </p>
                  )}
                </div>

                <Link href="/analysis">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full hy-btn-3d border-primary/35 bg-primary/10 text-primary hover:bg-primary/20 font-bold"
                  >
                    فتح مخصص التحليل والتدريب
                  </Button>
                </Link>
              </div>
            </div>

            {/* Interactive Course Checklist */}
            <div className="rounded-3xl hy-glass-3d p-6 sm:p-7 border border-white/10 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-white">سجل الكورسات والدروس التفاعلي</h3>
                  <p className="text-sm text-zinc-400 mt-1">
                    افتح أي كورس لتعليم الدروس المكتملة، أو اضغط إكمال الكورس مباشرة.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث عن كورس..."
                      className="pr-9 bg-black/50 border-white/10 h-10 text-sm w-full sm:w-56"
                    />
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-black/60 border border-white/10">
                    {[
                      { id: "all" as const, label: "الكل" },
                      { id: "in_progress" as const, label: "متبقية" },
                      { id: "completed" as const, label: "مكتملة" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCourseFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          courseFilter === f.id
                            ? "bg-primary text-black"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="py-12 text-center border-t border-white/10 space-y-3">
                  <p className="text-zinc-300 font-bold">لا توجد كورسات مطابقة للبحث أو التصفية الحالية.</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setCourseFilter("all");
                    }}
                    className="border-white/15 bg-black/50 text-white"
                  >
                    عرض جميع الكورسات
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-white/10 border-t border-white/10">
                  {filteredCourses.map((course) => {
                    const { doneCount, isCompleted, percent } = getCourseProgress(course);
                    const isExpanded = expandedCourseId === course.id;
                    const isTogglingCourse = pendingKey === `course:${course.id}`;

                    return (
                      <div key={course.id} className="py-5 first:pt-5 last:pb-1">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2.5 text-xs text-zinc-400 tabular-nums">
                              <span className="text-primary font-bold">{course.trackLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span>{course.level}</span>
                              <span aria-hidden="true">·</span>
                              <span>{course.totalHours} ساعات</span>
                              <span aria-hidden="true">·</span>
                              <span>+{course.xp} XP</span>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <h4 className="text-lg font-black text-white">{course.title}</h4>
                              {isCompleted && (
                                <CheckCircle2
                                  className="w-5 h-5 text-primary shrink-0"
                                  aria-label="مكتمل"
                                />
                              )}
                            </div>

                            <div className="flex items-center gap-3 pt-1 max-w-md">
                              <Progress value={percent} className="h-2 bg-white/10 flex-1" />
                              <span className="text-xs text-zinc-400 font-bold tabular-nums shrink-0">
                                {doneCount}/{course.lessons.length} ({percent}%)
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <Button
                              type="button"
                              variant={isCompleted ? "outline" : "default"}
                              disabled={Boolean(pendingKey)}
                              onClick={() => handleToggleCourse(course.id)}
                              className={`hy-btn-3d text-xs font-bold gap-1.5 whitespace-nowrap shrink-0 ${
                                isCompleted
                                  ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                                  : "bg-primary text-black hover:bg-primary/90"
                              }`}
                            >
                              <Check className="w-4 h-4" />
                              <span>
                                {isTogglingCourse
                                  ? "جاري الحفظ..."
                                  : isCompleted
                                  ? "مكتمل (إلغاء)"
                                  : "تحديد كمكتمل"}
                              </span>
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() =>
                                setExpandedCourseId(isExpanded ? null : course.id)
                              }
                              className="text-zinc-300 hover:text-white hover:bg-white/5 text-xs font-bold gap-1 whitespace-nowrap shrink-0"
                            >
                              <span>الدروس</span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {course.lessons.map((lesson, idx) => {
                              const lessonKey = `${course.id}:${lesson.id}`;
                              const checked =
                                isCompleted || completedLessonsSet.has(lessonKey);
                              const busy = pendingKey === `lesson:${lessonKey}`;

                              return (
                                <button
                                  key={lesson.id}
                                  type="button"
                                  disabled={Boolean(pendingKey)}
                                  onClick={() => handleToggleLesson(course.id, lesson.id)}
                                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-right transition-colors cursor-pointer ${
                                    checked
                                      ? "bg-primary/10 border-primary/35 text-white"
                                      : "bg-black/45 border-white/10 text-zinc-300 hover:border-white/25"
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span
                                      className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                                        checked
                                          ? "bg-primary border-primary text-black"
                                          : "border-zinc-600 bg-black/60"
                                      }`}
                                    >
                                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                    </span>
                                    <span className="text-xs sm:text-sm font-semibold truncate">
                                      {idx + 1}. {lesson.title}
                                    </span>
                                  </div>
                                  <span className="text-xs text-zinc-500 tabular-nums shrink-0">
                                    {busy ? "..." : lesson.duration}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 2: COMPLETED COURSES */}
        {activeTab === "courses" && (
          <motion.div
            key="tab-courses"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="rounded-3xl hy-glass-3d p-6 sm:p-8 border border-white/10 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  سجل الكورسات المكتملة
                </h2>
                <p className="text-sm text-zinc-400 mt-1">
                  جميع البرامج والمسارات التي أنهيت متطلباتها داخل الأكاديمية.
                </p>
              </div>
              <div className="text-sm font-bold text-primary tabular-nums">
                {completedCoursesList.length} من {ACADEMY_COURSES.length} كورسات
              </div>
            </div>

            {completedCoursesList.length === 0 ? (
              <div className="py-16 px-4 text-center border-t border-white/10 space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary">
                  <Trophy className="w-7 h-7" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-lg font-black text-white">
                    لم تكمل أي كورس بعد
                  </h3>
                  <p className="text-sm text-zinc-400">
                    ابدأ من قائمة التقدم والمسار التدريبي وحدد الدروس أو الكورسات التي أنهيتها ليتم توثيقها هنا مع نقاط الخبرة وتاريخ الإنجاز.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => setActiveTab("progress")}
                  className="hy-btn-3d bg-primary text-black hover:bg-primary/90 font-bold px-6"
                >
                  استعراض المسار التدريبي
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-white/10">
                {completedCoursesList.map((course) => {
                  const completedAt = userProfile?.courseCompletions?.[course.id];
                  return (
                    <Tilt3DCard
                      key={course.id}
                      maxTilt={4}
                      className="rounded-2xl bg-black/50 border border-primary/30 p-6 flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 tabular-nums">
                          <span className="text-primary font-bold">{course.trackLabel}</span>
                          <span>تاريخ الإتمام: {formatDateAr(completedAt)}</span>
                        </div>

                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-black text-white">{course.title}</h3>
                            <p className="text-xs text-zinc-400 mt-0.5">{course.subtitle}</p>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-1" />
                        </div>

                        <div className="flex items-center gap-3 text-xs text-zinc-400 pt-1 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-primary" />
                            {course.lessons.length} دروس
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-primary" />
                            {course.totalHours} ساعات
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-primary font-bold">+{course.xp} XP</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
                        <Link href={course.href}>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-white/15 bg-black/50 hover:bg-white/10 text-white font-bold text-xs"
                          >
                            الانتقال للقسم التدريبي
                          </Button>
                        </Link>
                        <button
                          type="button"
                          disabled={Boolean(pendingKey)}
                          onClick={() => handleToggleCourse(course.id)}
                          className="text-xs font-bold text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          إزالة من المكتملة
                        </button>
                      </div>
                    </Tilt3DCard>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 3: ACCOUNT SETTINGS */}
        {activeTab === "settings" && (
          <motion.div
            key="tab-settings"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-2 rounded-3xl hy-glass-3d p-6 sm:p-8 border border-white/10 space-y-6"
            >
              <div>
                <h2 className="text-xl font-black text-white">إعدادات الحساب والملف الشخصي</h2>
                <p className="text-sm text-zinc-400 mt-1">
                  عدّل اسمك التكتيكي، دورك داخل الفريق، وتفضيلات الإشعارات والترحيب.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-white/10">
                <div className="space-y-2">
                  <Label htmlFor="profile-display-name" className="text-xs font-bold text-zinc-300">
                    الاسم المعروض
                  </Label>
                  <Input
                    id="profile-display-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="أدخل اسمك في الأكاديمية"
                    className="h-11 bg-black/50 border-white/10 focus:border-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-gaming-tag" className="text-xs font-bold text-zinc-300">
                    اسم اللاعب / المعرف داخل اللعبة (IGN)
                  </Label>
                  <Input
                    id="profile-gaming-tag"
                    value={gamingTag}
                    onChange={(e) => setGamingTag(e.target.value)}
                    placeholder="مثال: HY_Legend"
                    className="h-11 bg-black/50 border-white/10 focus:border-primary/50"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-role" className="text-xs font-bold text-zinc-300">
                    الدور المفضل
                  </Label>
                  <select
                    id="profile-role"
                    value={preferredRole}
                    onChange={(e) =>
                      setPreferredRole(e.target.value as UserAccountSettings["preferredRole"])
                    }
                    className="w-full h-11 rounded-md border border-white/10 bg-black/60 px-3 text-sm text-white focus:outline-none focus:border-primary/50"
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-zinc-950">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-device" className="text-xs font-bold text-zinc-300">
                    منصة اللعب الأساسية
                  </Label>
                  <select
                    id="profile-device"
                    value={preferredDevice}
                    onChange={(e) =>
                      setPreferredDevice(
                        e.target.value as UserAccountSettings["preferredDevice"]
                      )
                    }
                    className="w-full h-11 rounded-md border border-white/10 bg-black/60 px-3 text-sm text-white focus:outline-none focus:border-primary/50"
                  >
                    {DEVICE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-zinc-950">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-bio" className="text-xs font-bold text-zinc-300">
                  نبذة قصيرة وأهدافك التدريبية
                </Label>
                <Textarea
                  id="profile-bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="اكتب هدفك في البطولات أو المهارات التي تعمل على تطويرها..."
                  rows={3}
                  className="bg-black/50 border-white/10 focus:border-primary/50 resize-none"
                />
              </div>

              <div className="space-y-4 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-white">إشعارات البريد الإلكتروني</p>
                    <p className="text-xs text-zinc-400">
                      استقبال التحديثات المهمة وتأكيدات الاستشارات عبر البريد.
                    </p>
                  </div>
                  <Switch
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                    aria-label="تفعيل إشعارات البريد الإلكتروني"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-white">تذكيرات الجلسات التدريبية</p>
                    <p className="text-xs text-zinc-400">
                      تنبيهات قبل مواعيد التدريب والتحليل المجدولة.
                    </p>
                  </div>
                  <Switch
                    checked={trainingReminders}
                    onCheckedChange={setTrainingReminders}
                    aria-label="تفعيل تذكيرات الجلسات التدريبية"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-white">رسالة الترحيب التفاعلية عند العودة</p>
                    <p className="text-xs text-zinc-400">
                      عرض بطاقة الترحيب ثلاثية الأبعاد عند تسجيل الدخول من جديد.
                    </p>
                  </div>
                  <Switch
                    checked={showReturningWelcome}
                    onCheckedChange={setShowReturningWelcome}
                    aria-label="إظهار رسالة الترحيب التفاعلية عند العودة"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-white/10">
                <Button
                  type="submit"
                  disabled={isSavingSettings}
                  className="hy-btn-3d bg-primary text-black hover:bg-primary/90 font-black px-7 h-11 gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingSettings ? "جاري الحفظ..." : "حفظ الإعدادات"}</span>
                </Button>
              </div>
            </form>

            {/* Account Security & Experience Info */}
            <div className="space-y-6">
              <div className="rounded-3xl hy-glass-3d p-6 border border-white/10 space-y-4">
                <div className="flex items-center gap-2 text-primary text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>بيانات الحساب والجلسة</span>
                </div>

                <div className="space-y-3 text-sm border-t border-white/10 pt-4">
                  <div>
                    <span className="text-xs text-zinc-400 block">البريد المرتبط</span>
                    <span className="text-white font-semibold break-all">{user.email}</span>
                  </div>

                  <div>
                    <span className="text-xs text-zinc-400 block">معرف الحساب</span>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <code className="text-xs font-mono text-zinc-300 truncate">
                        {user.uid}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyUid}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors shrink-0 cursor-pointer"
                        aria-label="نسخ معرف الحساب"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-white/5 tabular-nums">
                    <span>آخر تسجيل دخول</span>
                    <span className="text-zinc-200">{formatDateAr(userProfile?.lastLoginAt)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl hy-glass-3d p-6 border border-white/10 space-y-4">
                <div className="flex items-center gap-2 text-primary text-xs font-bold">
                  <Gamepad2 className="w-4 h-4" />
                  <span>تجربة الدخول 3D</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  يمكنك إعادة معاينة رسالة الترحيب السينمائية ثلاثية الأبعاد الخاصة بحسابك في أي وقت.
                </p>
                <div className="space-y-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => replayWelcomeExperience("returning_welcome")}
                    className="w-full hy-btn-3d border-primary/35 bg-primary/10 text-primary hover:bg-primary/20 font-bold text-xs"
                  >
                    معاينة ترحيب العودة 3D
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => replayWelcomeExperience("new_user_welcome")}
                    className="w-full text-zinc-300 hover:text-white hover:bg-white/5 font-bold text-xs"
                  >
                    إعادة عرض شاشة الترحيب الأولى
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
