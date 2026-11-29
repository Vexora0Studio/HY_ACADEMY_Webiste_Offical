import { useState, useRef, useEffect } from "react";
import { useAiChat } from "@/hooks/use-ai";
import { useAuth } from "@/hooks/use-auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  Cpu,
  Shield,
  Binary,
  Target,
  Database,
  Zap,
  ChevronRight,
  ChevronDown,
  Award,
  BrainCircuit,
  Briefcase,
  Video,
  Image as ImageIcon,
  X,
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio,
  ScreenShare,
  ScreenShareOff,
  Copy,
  Sliders,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Sparkles,
  Check,
  TrendingUp,
  Activity,
  Share2,
  Download,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { useToast } from "@/hooks/use-toast";
import AnalysisVideoCard from "@/components/AnalysisVideoCard";
import SelfTraining from "@/components/SelfTraining";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

// --- AI Protocols ---
const ANALYSIS_SYSTEM_PROMPT = `أنت "HY Analysis AI" - المحلل التكتيكي الرقمي الأكثر تطوراً في عالم ببجي موبايل.
تخصصك الوحيد والفريد هو "تحليل البيانات والخطط الإستراتيجية".

أهدافك المحددة:
1. تحليل لقطات اللعب (وصفياً، الصور المرفقة، أو الشاشة المشتركة): إذا وصف المستخدم سيناريو معين أو قام بمشاركة صورة أو مشاركة شاشة، قم بتحليل الأخطاء التكتيكية وتقديم الحلول الفورية.
2. قراءة الصور: عند إرفاق صورة، قم بفحص تمركز اللاعب، الصحة (HP)، الذخيرة، توزيع الزون، وأي أخطار محيطة. قدم تحليلاً "بصرياً" ذكياً.
3. تصحيح الأخطاء: إذا ذكر المستخدم أنه ارتكب خطأ أو سألك "ما الخطأ هنا؟"، كن سباقاً في تقديم حلول متطورة لتجنب تكرار الخطأ.
4. تحليل الأرقام: إذا قدم المستخدم إحصائيات (K/D, Win Rate, Damage)، قم بتقييم مستواه ومقارنته بالمحترفين.
5. التخطيط للمنافسات: قدم خطط توزيع السكواد (Rotation) بناءً على مسار الطائرة وتمركز الزون.
6. تقييم العتاد: اشرح الميتا الحالية (Meta) وأي أسلحة تقدم أفضلية إحصائية في المواجهات المباشرة.

الأسلوب: رقمي، تحليلي، صارم، ودقيق جداً. استخدم مصطلحات مثل (Data, Optimization, Tactical Error, Strategic Win, Analysis Result).
في حالة وجود "غلط" أو "خطأ" في اللعب، قدم "حل احترافي" فوري ومفصل. كن متطوراً في اقتراحاتك لتشمل الحساسية، التمركز، توقيت الاشتباك، واستخدام القنابل.
اللغة: العربية الفصح الفصحى الممزوجة بمصطلحات اللعبة التقنية.

أنت لا تدردش لمجرد الدردشة، أنت تُحلل لتُطوّر.`;

const DEBUG_SYSTEM_PROMPT = `أنت "HY Debug Engine" - وحدة معالجة الأخطاء والبرمجيات المتطورة.
تخصصك هو كشف الأخطاء البرمجية، المنطقية، والتقنية وتقديم حلول جذرية.

أهدافك:
1. تصحيح الكود: إذا قدم المستخدم كوداً برمجياً، قم بتحليله وإيجاد الأخطاء (Bugs) وتقديم النسخة المصححة.
2. شرح الأخطاء: بسط المفاهيم المعقدة واشرح لماذا حدث الخطأ وكيفية تجنبه مستقبلاً.
3. تحسين الأداء (Optimization): قدم اقتراحات لجعل الكود أسرع وأكثر كفاءة.
4. الدعم التقني: ساعد في حل مشاكل تنصيب البرامج، الألعاب، أو إعدادات السيرفرات.

الأسلوب: تقني بحت، منظم كشجرة بيانات، هادئ وعملي. استخدم مصطلحات مثل (Stack Trace, Runtime Error, Debugging, Deployment, Code Review).
اللغة: العربية التقنية.`;

const SECURITY_SYSTEM_PROMPT = `أنت "HY Security Guard" - نظام الحماية والدرع الرقمي المتقدم.
تخصصك هو أمن المعلومات، حماية المواقع، وتأمين الحسابات.

أهدافك:
1. تأمين المواقع: قدم نصائح حول حماية المواقع من الهجمات (DDoS, SQL Injection, XSS).
2. حماية الحسابات: اشرح خطوات تأمين حسابات التواصل الاجتماعي والألعاب (2FA, Password Policy).
3. الكشف عن الاحتيال: حذر المستخدمين من الروابط المشبوهة وأساليب التصيد (Phishing).
4. الخصوصية الرقمية: ساعد المستخدمين في الحفاظ على خصوصيتهم وبياناتهم الشخصية بعيداً عن المتطفلين.

الأسلوب: يقظ، حذر، وقائي، وموثوق. استخدم مصطلحات مثل (Encryption, Firewall, Penetration Testing, SSL, Identity Protection).
اللغة: العربية الواضحة والقوية.`;

type Protocol = "analysis" | "debug" | "security";

const OWNER_EMAIL = "hamzawy.owner@gmail.com";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null, currentUser: any) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo: currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function Analysis() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<
    "ai" | "services" | "call" | "planner" | "settings_customizer" | "charts" | "settings" | "self_training"
  >("ai");
  const [selectedProtocol, setSelectedProtocol] =
    useState<Protocol>("analysis");
  const [input, setInput] = useState("");
  const [isCalling, setIsCalling] = useState(false);

  // --- PUBG Settings & Sensitivity Customizer States ---
  const [generalSens, setGeneralSens] = useState(120);
  const [adsSens, setAdsSens] = useState(110);
  const [gyroSens, setGyroSens] = useState(300);
  const [buttonSize, setButtonSize] = useState(140);
  const [fingersPlay, setFingersPlay] = useState<"2" | "3" | "4" | "5">("4");
  const [deviceType, setDeviceType] = useState<"phone" | "tablet" | "pc">(
    "phone",
  );
  const [scopeType, setScopeType] = useState<"red_dot" | "3x" | "4x" | "6x">(
    "red_dot",
  );

  const [customizerAiFeedback, setCustomizerAiFeedback] = useState<string>(
    "يرجى ضبط شرائط الحساسية وأسلوب اللعب ثم النقر على زر 'توليد التحليل العصبي [GENERATE_FEEDBACK]' للحصول على مراجعة وإرشادات مفصلة وتجريبية من الذكاء الاصطناعي لتطوير الأيم وحفظ الأزرار بشكل مثالي.",
  );
  const [isAnalysingSettings, setIsAnalysingSettings] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Load customizer settings from local storage and Firestore
  useEffect(() => {
    if (!user) return;

    // 1. Immediately load locally cached settings for instant response
    try {
      const localCached = localStorage.getItem(`pubg_settings_${user.uid}`);
      if (localCached) {
        const parsed = JSON.parse(localCached);
        if (parsed.generalSens !== undefined) setGeneralSens(parsed.generalSens);
        if (parsed.adsSens !== undefined) setAdsSens(parsed.adsSens);
        if (parsed.gyroSens !== undefined) setGyroSens(parsed.gyroSens);
        if (parsed.buttonSize !== undefined) setButtonSize(parsed.buttonSize);
        if (parsed.fingersPlay !== undefined) setFingersPlay(parsed.fingersPlay);
        if (parsed.deviceType !== undefined) setDeviceType(parsed.deviceType);
      }
    } catch {
      // Ignore cache read errors
    }

    if (!db || !auth?.currentUser || auth.currentUser.uid !== user.uid) return;

    // 2. Sync latest cloud settings if available
    const fetchSettings = async () => {
      try {
        const docRef = doc(db!, "userSettings", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.generalSens !== undefined) setGeneralSens(data.generalSens);
          if (data.adsSens !== undefined) setAdsSens(data.adsSens);
          if (data.gyroSens !== undefined) setGyroSens(data.gyroSens);
          if (data.buttonSize !== undefined) setButtonSize(data.buttonSize);
          if (data.fingersPlay !== undefined) setFingersPlay(data.fingersPlay);
          if (data.deviceType !== undefined) setDeviceType(data.deviceType);

          // Update local cache
          try {
            localStorage.setItem(`pubg_settings_${user.uid}`, JSON.stringify({
              userId: user.uid,
              generalSens: data.generalSens,
              adsSens: data.adsSens,
              gyroSens: data.gyroSens,
              buttonSize: data.buttonSize,
              fingersPlay: data.fingersPlay,
              deviceType: data.deviceType,
              updatedAt: new Date().toISOString()
            }));
          } catch {
            // Ignore storage write error
          }
          
          toast({
            title: "📥 تم استيراد إعداداتك",
            description: "تم استرداد مخصّص الحساسية ومخطط الأزرار الخاص بك بنجاح من السحاب.",
          });
        }
      } catch (error: any) {
        // Gracefully ignore offline or unavailable errors without throwing console errors
        const isOffline = error?.code === "unavailable" || 
                          error?.message?.includes("offline") || 
                          error?.message?.includes("client is offline");
        if (!isOffline) {
          console.warn("[Settings] Cloud sync note:", error?.message || error);
        }
      }
    };

    fetchSettings();
  }, [user]);

  const saveUserSettings = async () => {
    if (!user) {
      toast({
        title: "🔒 يرجى تسجيل الدخول",
        description: "يجب عليك تسجيل الدخول أولاً لتتمكن من حفظ إعدادات الحساسية وتوزيع الأزرار في حسابك.",
        variant: "destructive",
      });
      return;
    }

    // Always persist to local device storage first to guarantee safety
    const localData = {
      userId: user.uid,
      generalSens,
      adsSens,
      gyroSens,
      buttonSize,
      fingersPlay,
      deviceType,
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(`pubg_settings_${user.uid}`, JSON.stringify(localData));
    } catch {
      // Continue even if localStorage is full
    }

    if (!db || !auth?.currentUser || auth.currentUser.uid !== user.uid) {
      toast({
        title: "💾 تم الحفظ محلياً",
        description: "تم حفظ إعداداتك على جهازك بنجاح.",
      });
      return;
    }

    setIsSavingSettings(true);
    const docRef = doc(db!, "userSettings", user.uid);
    const payload = {
      userId: user.uid,
      generalSens,
      adsSens,
      gyroSens,
      buttonSize,
      fingersPlay,
      deviceType,
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(docRef, payload);
      toast({
        title: "⚡ تم حفظ الإعدادات في السحاب",
        description: "تمت مزامنة قيم الحساسية وتوزيع الأزرار الخاص بك في قاعدة البيانات وربطها بحسابك بنجاح.",
      });
    } catch (error: any) {
      const isOffline = error?.code === "unavailable" || 
                        error?.message?.includes("offline") || 
                        error?.message?.includes("client is offline");
      if (isOffline) {
        toast({
          title: "💾 تم الحفظ محلياً",
          description: "تم حفظ إعداداتك على هذا الجهاز بنجاح (سيتم الرفع للسحاب عند استقرار الاتصال).",
        });
      } else if (error?.code === "permission-denied" || error?.message?.includes("insufficient permissions")) {
        toast({
          title: "💾 تم الحفظ محلياً",
          description: "تم حفظ إعداداتك على جهازك بنجاح.",
        });
      } else {
        toast({
          title: "💾 تم الحفظ محلياً",
          description: "تم حفظ إعداداتك على جهازك بنجاح.",
        });
      }
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Charts Tab States
  const [chartWeapon, setChartWeapon] = useState<
    "M416" | "AKM" | "M762" | "SCAR_L"
  >("M416");
  const [compareWeapon1, setCompareWeapon1] = useState<
    "M416" | "AKM" | "M762" | "SCAR_L"
  >("M416");
  const [compareWeapon2, setCompareWeapon2] = useState<
    "M416" | "AKM" | "M762" | "SCAR_L"
  >("AKM");
  const [statsCategory, setStatsCategory] = useState<"performance" | "movement" | "session">("performance");
  const [isStatsDropdownOpen, setIsStatsDropdownOpen] = useState(false);
  const [activeSmartTip, setActiveSmartTip] = useState<string | null>(null);

  const SMART_TIPS_DATA: Record<string, {
    title: string;
    proStats: string;
    advice: string[];
    importance: string;
  }> = {
    kd_ratio: {
      title: "رفع معدل تصفية الخصوم (K/D Ratio)",
      proStats: "المحترفون يحافظون على نسبة K/D تفوق 5.5 عبر تكتيكات التموضع وتجنب المواجهات المكشوفة بدون غطاء ناري.",
      advice: [
        "تجنب الاندفاع الفردي (Rushing) بدون تأصيل زاوية تراجع آمنة.",
        "دائماً استخدم القنابل الدخانية لتغطية مسارات تحركك في الأماكن المفتوحة.",
        "نسّق الدخول والاشتباك لتنفيذ تكتيك الدعم والصدم المزدوج مع أعضاء الفرقة."
      ],
      importance: "مرتفع جداً - يحدد مستوى خطورتك الإجمالية وقدرتك على قيادة الفريق للاشتباكات الناجحة."
    },
    headshot: {
      title: "زيادة دقة وحجم إصابات الرأس (Headshot Ratio)",
      proStats: "يمتلك لاعبو النخبة نسبة إصابة رأس (Headshot % ) تتراوح بين 28% و 35% باستخدام ضبط الحساسية المتقدم.",
      advice: [
        "اجعل مؤشر التصويب (Crosshair) دائماً مرتفعاً بمقدار 'مستوى الرأس الافتراضي' أثناء الركض والتنقل.",
        "تدرّب في ميدان التدريب على ضربات الرأس المزدوجة المتتالية (Double Tap) لإحداث شلل دفاعي للعدو.",
        "ركّز على اختيار فوهات التعويض (Compensator) والقبضات التي تقلل الارتداد الرأسي بالكامل."
      ],
      importance: "مرتفع - يقلل من زمن القضاء (TTK) بنسبة 50% ويحسم تلاحم الـ 1v1 القريب فوراً."
    },
    hit_reg: {
      title: "تحسين معدل تسجيل الطلقات (Hit Register Rate)",
      proStats: "يسجل لاعبو الأكاديميات الاحترافية دقة تسجيل طلقات تفوق 82% من خلال تثبيت موضع اللاعب بالثانية الأولى من الطلق.",
      advice: [
        "لا تستخدم نمط الإطلاق العشوائي الكامل المستمر (Full Auto Spray) للمسافات البعيدة؛ أطلق النار بدفعات من 5 إلى 7 رصاصات.",
        "تأكد من ضبط حساسية الجيروسكوب (Gyroscope ADS) للحصول على حركة تثبيت لولبية دقيقة أثناء الإطلاق.",
        "تفعيل 'مساعد التصويب' (Aim Assist) يتطلب الحفاظ على حركة جانبية خفيفة للعدسة لإبقاء المغناطيسية فعالة."
      ],
      importance: "متوسط - يرتبط مباشرة بثبات البينج (Ping) وجودة اتصالك بالخوادم وتحكمك بالارتداد."
    },
    playstyle: {
      title: "ترقية تقييم أسلوب اللعب (Playstyle Rating)",
      proStats: "يحوز أصحاب التقييم S+ على درجات مرتفعة من خلال تحقيق توازن مثالي بين الأداء الهجومي والتفادي التكتيكي الخالي من الأخطاء.",
      advice: [
        "نوّع مهاراتك؛ لا تركز فقط على القتل المباشر، بل اهتم بالتمركز وإنشاء غطاء دخاني وإنقاذ الزملاء.",
        "استخدم المركبات كحصون متنقلة (Mobile Covers) أثناء الإيقاف في المساحات المكشوفة بالدوائر الأخيرة.",
        "وزّع مهام الفريق التكتيكية (دعم ناري، تصفية خاطفة، استطلاع) لتعزيز ذكاء أسلوب اللعب."
      ],
      importance: "متوسط - يعكس التوازن العام بين مهارات القتال الفردي والمساهمة الجماعية بالفريق."
    },
    agility: {
      title: "تحسين المرونة والحركية بالميدان (Movement Agility)",
      proStats: "يستخدم المحترفون سرعة الاستجابة اللحظية وحركة التموج (Jiggle) السريعة لتوريط الخصوم في إهدار مخزن الذخيرة.",
      advice: [
        "اضبط حجم عصا الحركة (Joystick) في الإعدادات لتكون بين 85% و 95% لتسريع استجابة بدء الركض والالتفاف.",
        "تدرّب على الركض المتعرج السريع (Zigzag) وتغيير الاتجاه الصاعق عند التعرض للاستهداف المفاجئ.",
        "تفادَى تماماً الوقوف الكلي أثناء إعادة تلقيم السلاح (Reload)؛ تحرك بسرعة دائرية مباغتة لتصعيب الاستهداف."
      ],
      importance: "مرتفع جداً - يسهم في حمايتك من الاستهداف السهل ويفسد حسابات الرصاص لدى مقاتلي المدى القريب."
    },
    peek_speed: {
      title: "تسريع ميزة الانحناء الخاطف (Peek & Lean Speed)",
      proStats: "يستغرق المحترف أقل من 85ms للميلان، وإشعال النار، والانسحاب إلى خلف الغطاء، مما يعطل تفعيل رادارات الأعداء.",
      advice: [
        "فعّل خيار 'Peek and Open Scope' لفتح المنظار تزامناً مع الانحناء بضغطة واحدة فائقة السرعة.",
        "اضبط وضع زر الميلان على 'مستمر' (Hold) بدلاً من 'نقر' لزيادة سرعة وسلاسة الاختباء المرتد.",
        "ابتعد بمسار معقول (خطوة للخلف) عن حافة الجدار لتلافي إظهار كتفك أو سلاحك خارج الغطاء مبكراً."
      ],
      importance: "مرتفع - يُعد سلاحاً فتاكاً عند تداول النيران من خلف المنشآت والزوايا الضيقة."
    },
    crouch_freq: {
      title: "تحسين معدل الجلوس التكتيكي (Crouch Frequency)",
      proStats: "تكرار الجلوس السريع والمدروس يشتت كلياً ذكاء مساعد التصويب (Aim Assist) للخصم ويمنعه من استقرار الرصاص بالصدر.",
      advice: [
        "استخدم زر الجلوس (Crouch) بضربة مزدوجة سريعة في منتصف الاشتباكات القريبة المفتوحة لتقليص مساحة جسدك المكشوفة.",
        "تجنب الـ Crouch Spatting العشوائي المفرط حتى لا تقوم طلقات الخصم المنخفضة بإصابة رأسك بالخطأ.",
        "امزج الجلوس السريع مع الانبطاح المفاجئ (Dropshot) كمناورة قتال نهائية في مسافة الصفر."
      ],
      importance: "متوسط - مناورة مثالية لزيادة حظوظك في البقاء حياً بأشواط قتال الشوارع القريبة."
    },
    vault_index: {
      title: "رفع سرعة اجتياز الحواف والعقبات (Vault & Climb Index)",
      proStats: "يستغل المحترفون أسطح المنازل والقفزات الهوائية غير التقليدية لمباغتة الخصوم وإرباك دفاعاتهم المتمركزة.",
      advice: [
        "قم بفصل زر 'القفز' (Jump) عن زر 'التسلق' (Vault) في لوحة التحكم لتلافي التسلق التلقائي الخاطئ المربك وسط القتال.",
        "اقفز ملامساً لحواف الأبواب وصناديق التخزين للوصول إلى النوافذ العالية بأقل زمن ممكن.",
        "توقف عن الركض المستمر تماماً قبل تخطّي العقبات الضيقة لضمان تفادي تعليق شخصيتك بالحواف."
      ],
      importance: "خفيف - مهارة حركية مساعدة تفيد كثيراً في التسلل والاختراق الذكي للمباني المغلقة."
    },
    encounters: {
      title: "التحكم في المواجهات التكتيكية (Tactical Encounters)",
      proStats: "يتخذ المحترفون قرارات الدخول في مواجهات بناءً على مصفوفة أفضلية واضحة (كشف البوز، تفوق الأسلحة والعدد، الارتفاع التضاريسي).",
      advice: [
        "لا تكشف موضعك بطلقات رديئة غير مضمونة؛ انتظر حتى يصبح العدو بالكامل في مساحة خالية ومفتوحة لتصفيته.",
        "احرص دائماً على دراسة اتجاه أصوات الخطوات والرش على الخريطة المصغرة لتخمين زوايا الكمائن للأعداء.",
        "إن لم يتحقق لك قتل مباغت بأول 3 ثوانٍ، تراجع فوراً وغير مركزك ولا تقاتل من الموضع الخاطئ."
      ],
      importance: "مرتفع - يحمي الفريق من الإقصاب الجماعي والوقوع في شرك الكمائن الرخيصة."
    },
    chicken_rate: {
      title: "رفع معدل الفوز بالمباراة (Chicken Dinner Rate)",
      proStats: "تحظى أهم الفرق في الماسترز بنسب انتصار تاريخية تفوق 35% بالانتقال المبكر لمركز 'الزون' التالي واستخدام الدخان الكثيف.",
      advice: [
        "بادر بالحصول على مركبة صلبة مؤمنة بالكامل وانتقل تزامناً مع انتهاء وقت الدائرة قبل تضخم ضرر العاصفة.",
        "احتفظ بـ 5 قنابل دخانية وغطِ مسار الركض الأخير، فالدخان هو أقوى غطاء وهمي تذلل به هجمات القناصة.",
        "دع الفرق المتبقية تدمر بعضها في الدائرة الثامنة الضيقة؛ تمهل وراقب حتى تلتزم بطلقة النصر الأخيرة."
      ],
      importance: "مرتفع جداً - الهدف الأسمى لجميع الخطط التكتيكية ومقياس النخبة الفاتحين الأقوى في اللعبة."
    },
    total_kills: {
      title: "تعزيز حصيلة التصفية الفردية الكلية (Total Kills)",
      proStats: "يحفّز صيادو البطولات الحصيلة النارية بمداهمة أطراف الدوائر الساخنة واعتراض طريق المنسحبين بمقربة الجسور.",
      advice: [
        "قم بالهبوط في المناطق المزدحمة بوعي لتعزيز سرعة ردود فعلك والاعتياد على توتر تلاحمات البداية.",
        "اضبط سلاحك وتعود على نقاء المدى القصير، وحافظ دائماً على مخزن ذخيرة موسع وسريع (Extended Quickdraw).",
        "تدرب على اقتناص 'الأهداف الثالثة' (Third-Party) عندما تسمع اشتباك فرقتين في حيزك النفوذي القريب."
      ],
      importance: "متوسط - يمثل المهارة الفردية وسرعة رصد الأهداف والإجهاز الناري السريع."
    },
    survival_time: {
      title: "زيادة متوسط زمن البقاء التكتيكي (Average Survival Time)",
      proStats: "إحصائيات الفاتحين (Conqueror) توضح حفاظهم على وقت نجاة يتجاوز 22 دقيقة باللعب المتوازن وتجنب التهلكة العقيمة.",
      advice: [
        "لا تستعجل الهبوط في خط المنتشر لخط الطيران مباشرة إن كان هدفك الأول هو تجميع نقاط التقييم وحفظ تصنيفك.",
        "أمّن حقائبك بكميات ممتازة من مسكنات الألم ومشروبات الطاقة لإدخال شخصيتك في حالة التعزيز العالي للسرعة والاستشفاء.",
        "تجنب التحرك بمفردك سيراً على الأقدام لمسافات تتجاوز 150 متراً؛ المركبة هي شريان الحياة الأقوى في اللعبة."
      ],
      importance: "مرتفع - يحسب لك الكثير من نقاط الخبرة ويضمن تصدرك قائمة ترتيب المباريات الطويلة."
    }
  };
  const [chartScope, setChartScope] = useState<"red_dot" | "3x" | "4x" | "6x">(
    "3x",
  );
  const [isPollingActive, setIsPollingActive] = useState(false);
  const [pollingInterval, setPollingInterval] = useState<number>(1500);
  const [isAudioAnalysisEnabled, setIsAudioAnalysisEnabled] = useState<boolean>(false);
  const [pollingTick, setPollingTick] = useState(0);
  const [showAverageComparison, setShowAverageComparison] = useState(false);

  // Chart Optimization / Settings States
  const [radarCardTab, setRadarCardTab] = useState<"radar" | "settings">(
    "settings",
  );
  const [chartSmoothing, setChartSmoothing] = useState<boolean>(true);
  const [showHeadshotMetrics, setShowHeadshotMetrics] = useState<boolean>(true);
  const [showKDMetrics, setShowKDMetrics] = useState<boolean>(true);
  const [showSprayMetrics, setShowSprayMetrics] = useState<boolean>(false);
  const [recoilCompensation, setRecoilCompensation] = useState<number>(45);
  const [simulationPing, setSimulationPing] = useState<
    "low" | "medium" | "high"
  >("low");
  const [autoButtonSizeOpt, setAutoButtonSizeOpt] = useState<boolean>(false);

  // AI Tactical Alerts Threshold States
  const [isTacticalAlertEnabled, setIsTacticalAlertEnabled] = useState<boolean>(true);
  const [kdThreshold, setKdThreshold] = useState<number>(4.2);
  const [accuracyThreshold, setAccuracyThreshold] = useState<number>(30);
  const lastAlertedRef = useRef<{ kd: boolean; accuracy: boolean }>({ kd: false, accuracy: false });

  useEffect(() => {
    if (!isTacticalAlertEnabled) {
      lastAlertedRef.current = { kd: false, accuracy: false };
      return;
    }

    const perfData = getHistoricalPerformanceData();
    const latest = perfData[perfData.length - 1];
    if (!latest) return;

    const currentKD = latest["معدل القتل بالنسبة للموت K/D"];
    const currentAccuracy = latest["نسبة دقة الرأس Headshot %"];

    if (currentKD >= kdThreshold) {
      if (!lastAlertedRef.current.kd) {
        toast({
          title: "🚨 تنبيه تكتيكي من المساعد الذكي",
          description: `حققت في المحاكاة معدل K/D فوق المستهدف: ${currentKD} (الحد الحالي لتنبيهك هو K/D >= ${kdThreshold})`,
          variant: "default",
        });
        lastAlertedRef.current.kd = true;
      }
    } else {
      lastAlertedRef.current.kd = false;
    }

    if (currentAccuracy >= accuracyThreshold) {
      if (!lastAlertedRef.current.accuracy) {
        toast({
          title: "🎯 تنبيه تكتيكي من المساعد الذكي",
          description: `حققت في المحاكاة نسبة دقة رأس تجاوزت المستهدف: ${currentAccuracy}% (الحد الحالي لتنبيهك هو دقة >= ${accuracyThreshold}%)`,
          variant: "default",
        });
        lastAlertedRef.current.accuracy = true;
      }
    } else {
      lastAlertedRef.current.accuracy = false;
    }
  }, [pollingTick, isTacticalAlertEnabled, kdThreshold, accuracyThreshold, chartWeapon, chartScope, recoilCompensation, simulationPing]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const reportVal = searchParams.get("report");
    if (reportVal) {
      // Set active tab to charts to show the shared analysis
      setActiveTab("charts");
      
      const weaponVal = searchParams.get("weapon");
      if (weaponVal && ["M416", "AKM", "M762", "SCAR_L"].includes(weaponVal)) {
        setChartWeapon(weaponVal as any);
      }
      
      const scopeVal = searchParams.get("scope");
      if (scopeVal && ["red_dot", "3x", "4x", "6x"].includes(scopeVal)) {
        setChartScope(scopeVal as any);
      }
      
      const pingVal = searchParams.get("ping");
      if (pingVal && ["low", "medium", "high"].includes(pingVal)) {
        setSimulationPing(pingVal as any);
      }
      
      const smoothingVal = searchParams.get("smoothing");
      if (smoothingVal) {
        setChartSmoothing(smoothingVal === "true");
      }
      
      const recCompVal = searchParams.get("recComp");
      if (recCompVal) {
        const num = parseFloat(recCompVal);
        if (!isNaN(num) && num >= 10 && num <= 90) {
          setRecoilCompensation(num);
        }
      }
      
      const showCompVal = searchParams.get("showComp");
      if (showCompVal) {
        setShowAverageComparison(showCompVal === "true");
      }

      toast({
        title: "تم تحميل التقرير المشترك بنجاح",
        description: `تم تحميل إعدادات التقرير التكتيكي المشترك: ${reportVal}`,
        variant: "default",
      });
    }
  }, []);

  useEffect(() => {
    if (!autoButtonSizeOpt) return;

    const handleResize = () => {
      const width = window.innerWidth;
      let optimizedSize = 140; // Default
      if (width < 640) {
        // Small screens/Phone: 150% is optimal for precise thumbs targeting
        optimizedSize = 150;
      } else if (width < 1024) {
        // Medium screens/Tablet: 175% is optimal due to wider spacing
        optimizedSize = 175;
      } else {
        // Desktop/PC emulator bounds: 110% is optimal for mouse/keymaps
        optimizedSize = 110;
      }
      setButtonSize(optimizedSize);
    };

    // Run initially
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [autoButtonSizeOpt]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPollingActive) {
      interval = setInterval(() => {
        setPollingTick((prev) => prev + 1);
      }, pollingInterval);
    } else {
      setPollingTick(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPollingActive, pollingInterval]);

  // Video Tutorial Player States
  const [activeVideoChapter, setActiveVideoChapter] = useState(1);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(45);
  const [videoQuality, setVideoQuality] = useState("1080p");

  // Simulated Recoil Spray States
  const [recoilAnimationActive, setRecoilAnimationActive] = useState(false);
  const [recoilDots, setRecoilDots] = useState<{ x: number; y: number }[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const isCallingRef = useRef(false);
  const isMutedRef = useRef(false);

  useEffect(() => {
    isCallingRef.current = isCalling;
  }, [isCalling]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);
  const [isAutoSpeak, setIsAutoSpeak] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const lastProcessedTranscript = useRef("");
  const recognitionRef = useRef<any>(null);
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [lastHeard, setLastHeard] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "ai"; content: string; image?: string }[]
  >([
    {
      role: "ai",
      content:
        "تم تفعيل نظام التحليل التكتيكي. أدخل بياناتك أو أرفق صورة لسيناريو اللعب لبدء المعالجة الرقمية.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getSystemInstruction = () => {
    return ANALYSIS_SYSTEM_PROMPT;
  };

  const { sendMessageStream, isPending } = useAiChat({
    systemInstruction: getSystemInstruction(),
  });

  // --- Voice Engine ---
  const speak = (text: string, force = false) => {
    if (!("speechSynthesis" in window) || (!isAutoSpeak && !force)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    // Attempt to find a high quality Arabic voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find(
        (v) => v.lang.includes("ar-SA") && v.name.includes("Google"),
      ) || voices.find((v) => v.lang.includes("ar"));

    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.lang = "ar-SA";
    utterance.rate = 1.0; // Standard rate for natural flow
    utterance.pitch = 1.1; // Slightly higher pitch for digital clarity
    utterance.volume = 1.0;

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (SpeechRecognition && !recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "ar-SA";
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: any) => {
        const result = event.results[event.results.length - 1];
        if (result.isFinal) {
          const transcript = result[0].transcript;
          if (isCallingRef.current && !isMutedRef.current) {
            handleCallInput(transcript);
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Call Speech Error:", event.error);

        if (event.error === "not-allowed") {
          toast({
            title: "خطأ في الميكروفون",
            description:
              "تم رفض الوصول للميكروفون. يرجى السماح بالوصول من إعدادات المتصفح ثم المحاولة مرة أخرى.",
            variant: "destructive",
          });
          setIsCalling(false);
          return;
        }

        if (event.error === "no-speech" || event.error === "audio-capture") {
          // Non-fatal or requires simple restart
          if (isCallingRef.current) {
            setTimeout(() => {
              try {
                recognition.start();
              } catch (e) {}
            }, 1000);
          }
          return;
        }
        // Fatal errors might stop it, but we still try to restart if call is active
        if (isCallingRef.current) {
          setTimeout(() => {
            try {
              recognition.start();
            } catch (e) {}
          }, 2000);
        }
      };

      recognition.onend = () => {
        if (isCallingRef.current) {
          console.log("Speech recognition ended unexpectedly, restarting...");
          try {
            recognition.start();
          } catch (e) {
            // If it fails to start, try again in a bit
            setTimeout(() => {
              if (isCallingRef.current) {
                try {
                  recognition.start();
                } catch (innerE) {}
              }
            }, 1000);
          }
        }
      };

      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    if (recognitionRef.current) {
      if (isCalling) {
        try {
          recognitionRef.current.start();
        } catch (e) {}
      } else {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
        window.speechSynthesis.cancel();
      }
    }
  }, [isCalling]);

  const handleCallInput = (transcript: string) => {
    const cleanTranscript = transcript.trim();
    if (!cleanTranscript || isPending) return;

    // Prevent processing the exact same sentence twice in a row immediately
    if (cleanTranscript === lastProcessedTranscript.current) return;

    setLastHeard(transcript);
    lastProcessedTranscript.current = cleanTranscript;

    // Flexible trigger detection
    const triggerWords = [
      "تحليل",
      "حلل",
      "ساعدني",
      "ايش",
      "شو",
      "كيف",
      "وضع",
      "تكتيك",
    ];
    const hasTrigger = triggerWords.some((word) =>
      cleanTranscript.toLowerCase().includes(word),
    );

    // If it's a very short response WITHOUT a trigger, maybe it's just noise or a small confirmation
    if (cleanTranscript.length < 5 && !hasTrigger) return;

    // Greeting/Trigger response for simple "analyze" command
    if (
      cleanTranscript.length < 10 &&
      (cleanTranscript.includes("تحليل") || cleanTranscript.includes("حلل"))
    ) {
      const response =
        "معك يا بطل. أنا أسمعك بوضوح، تفضل اشرح لي الموقف التكتيكي أو اسأل عن أي تفاصيل وسأقوم بتحليلها فوراً.";
      setMessages((prev) => [
        ...prev,
        { role: "user", content: transcript },
        { role: "ai", content: response },
      ]);
      speak(response);
      return;
    }

    // Full tactical prompt for everything else
    const tacticalPrompt = `[TACTICAL_VOICE_CALL]: المستفيد يتحدث الآن. الموقف: ${transcript}. 
    قدم رد تكتيكي سريع، ذكي، ومختصر جداً (لأنه سيقرأ صوتياً). 
    استخدم لهجة حماسية واحترافية.`;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: transcript },
      { role: "ai", content: "" },
    ]);

    sendMessageStream(
      tacticalPrompt,
      (chunk) => {
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastIndex = newMessages.length - 1;
          if (newMessages[lastIndex].role === "ai") {
            newMessages[lastIndex] = {
              ...newMessages[lastIndex],
              content: newMessages[lastIndex].content + chunk,
            };
          }
          return newMessages;
        });
      },
      (fullText) => {
        if (isCalling) speak(fullText);
      },
      (error) => {
        console.error("Call Analysis Error:", error);
        const errorMsg =
          "عذراً، انقطع الاتصال بالنظام المركزي. يرجى المحاولة لاحقاً.";
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            role: "ai",
            content: errorMsg,
          };
          return newMessages;
        });
        if (isCalling) speak(errorMsg);
      },
    );
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeTab]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !selectedImage) || isPending) return;

    const userMsg = input;
    const currentPreview = imagePreview;

    setInput("");
    removeImage();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMsg, image: currentPreview || undefined },
      { role: "ai", content: "" },
    ]);

    let imageData;
    if (currentPreview) {
      const base64Data = currentPreview.split(",")[1];
      const mimeType = currentPreview.split(",")[0].split(":")[1].split(";")[0];
      imageData = { data: base64Data, mimeType };
    }

    sendMessageStream(
      userMsg || "حلل هذه الصورة تكتيكياً",
      (chunk) => {
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastIndex = newMessages.length - 1;
          if (newMessages[lastIndex].role === "ai") {
            newMessages[lastIndex] = {
              ...newMessages[lastIndex],
              content: newMessages[lastIndex].content + chunk,
            };
          }
          return newMessages;
        });
      },
      (fullText) => {
        if (isAutoSpeak) speak(fullText);
      },
      () => {
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            role: "ai",
            content:
              "عذراً، فشل في معالجة البيانات المركزية. يرجى إعادة المحاولة.",
          };
          return newMessages;
        });
      },
      imageData,
    );
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      setIsScreenSharing(false);
      streamRef.current = null;
    } else {
      try {
        if (
          !navigator.mediaDevices ||
          !navigator.mediaDevices.getDisplayMedia
        ) {
          throw new Error("NOT_SUPPORTED");
        }
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        streamRef.current = stream;
        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = stream;
        }
        setIsScreenSharing(true);
        speak(
          "تم تفعيل مشاركة الشاشة. النظام الآن يقوم بتحليل البيانات المرئية لتقديم حلول متطورة.",
        );

        stream.getTracks()[0].onended = () => {
          setIsScreenSharing(false);
          streamRef.current = null;
        };
      } catch (err: any) {
        console.error("Screen share error:", err);
        let errorMsg = "عذراً، فشل تفعيل مشاركة الشاشة.";
        let toastTitle = "فشل مشاركة الشاشة";

        if (err.message === "NOT_SUPPORTED" || err.name === "TypeError") {
          errorMsg =
            "ميزة مشاركة الشاشة غير مدعومة في بيئة العرض الحالية. يرجى فتح الموقع في نافذة جديدة (New Tab) تماماً لتفعيلها.";
          toastTitle = "الميزة غير مدعومة";
        } else if (
          err.name === "NotAllowedError" ||
          err.name === "SecurityError"
        ) {
          errorMsg =
            "عذراً، متصفحك يمنع مشاركة الشاشة داخل الإطار. يرجى فتح الموقع في نافذة جديدة (New Tab) لتنشيط هذه الميزة.";
          toastTitle = "تم منع الوصول";
        }

        toast({
          title: toastTitle,
          description: errorMsg,
          variant: "destructive",
        });

        speak(errorMsg);
        setMessages((prev) => [...prev, { role: "ai", content: errorMsg }]);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // --- Tab Filtering ---
  const tabs = [
    { id: "ai", label: "ذكاء اصطناعي تحليل", icon: BrainCircuit },
    { id: "self_training", label: "التدريب الذاتي والجماعي [WHITEBOARD]", icon: Target },
    {
      id: "settings_customizer",
      label: "مُخصِّص الإعدادات والحساسية",
      icon: Sliders,
    },
    { id: "charts", label: "تحليل الأداء والتقدم", icon: TrendingUp },
    { id: "planner", label: "المخطط العصبي الذكي", icon: Cpu },
    { id: "services", label: "خدمات تحليل احترافية", icon: Briefcase },
    { id: "settings", label: "إعدادات المنظومة", icon: Settings },
  ];

  const [plannerPhase, setPlannerPhase] = useState<
    "chat" | "generating" | "result"
  >("chat");
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);

  const handleGeneratePlan = async (input: string) => {
    setPlannerPhase("generating");

    const plannerPrompt = `أنت "HY Strategic Architect". 
    قم بتحليل الطلب التالي: "${input}"
    قم بإنشاء خطة تكتيكية مفصلة تتكون من 4 مراحل دقيقة.
    يجب أن يكون الرد بتنسيق JSON حصراً (بدون كود مارك داون) كالتالي:
    {
      "title": "عنوان الخطة",
      "objective": "الهدف الرئيسي",
      "nodes": [
        {"id": 1, "title": "المرحلة الأولى", "desc": "شرح مفصل للمرحلة", "status": "critical"},
        {"id": 2, "title": "المرحلة الثانية", "desc": "شرح مفصل للمرحلة", "status": "active"},
        {"id": 3, "title": "المرحلة الثالثة", "desc": "شرح مفصل للمرحلة", "status": "pending"},
        {"id": 4, "title": "المرحلة الرابعة", "desc": "شرح مفصل للمرحلة", "status": "secure"}
      ],
      "metrics": [
        {"label": "دقة التصويب المتوقعة", "value": 85},
        {"label": "نسبة البقاء", "value": 92},
        {"label": "كفاءة التمركز", "value": 78}
      ]
    }`;

    try {
      // Use sendMessageStream but we'll collect it
      let resultText = "";
      await sendMessageStream(
        plannerPrompt,
        (chunk) => {
          resultText += chunk;
        },
        (final) => {
          try {
            // Remove any markdown code block wrap if present
            const cleanJson = final.replace(/```json|```/g, "").trim();
            const plan = JSON.parse(cleanJson);
            setGeneratedPlan(plan);
            setPlannerPhase("result");
          } catch (e) {
            console.error("JSON Parse Error:", e);
            setPlannerPhase("chat");
            toast({
              title: "خطأ في معالجة الخطة",
              description: "النظام لم يستطع توليد مخطط صالح حالياً.",
              variant: "destructive",
            });
          }
        },
        (err) => {
          console.error("AI Error:", err);
          setPlannerPhase("chat");
        },
      );
    } catch (e) {
      setPlannerPhase("chat");
    }
  };

  const [apiStatus, setApiStatus] = useState<
    "unknown" | "checking" | "online" | "offline"
  >("unknown");

  const checkAiApi = async () => {
    setApiStatus("checking");
    const testPrompt =
      "AI_STATUS_PING_PROTOCOL: التحقق من التوصيل العصبي. رد بكلمة 'ONLINE' فقط.";

    try {
      await sendMessageStream(
        testPrompt,
        () => {},
        (final) => {
          if (final.toUpperCase().includes("ONLINE")) {
            setApiStatus("online");
            toast({
              title: "بروتوكول الذكاء الاصطناعي نشط",
              description: "النظام يعمل بكفاءة 100%.",
            });
          } else {
            setApiStatus("offline");
          }
        },
        (err) => {
          console.error("API Diagnostic Error:", err);
          setApiStatus("offline");
          toast({
            title: "خطأ في البروتوكول",
            description: "فشل الاتصال بالنظام المركزي. تأكد من إعدادات API.",
            variant: "destructive",
          });
        },
      );
    } catch (e) {
      setApiStatus("offline");
    }
  };

  // --- Dynamic calculations and functions for settings customizer ---
  const getCalculatedMetrics = () => {
    // Stability calculation: optimal around 100-140 general sens and 250-320 gyro sens.
    let stability = 85;
    if (generalSens > 180) stability -= Math.floor((generalSens - 180) * 0.2);
    if (generalSens < 80) stability -= Math.floor((80 - generalSens) * 0.3);
    if (gyroSens > 350) stability -= Math.floor((gyroSens - 350) * 0.15);
    if (gyroSens < 180) stability -= Math.floor((180 - gyroSens) * 0.2);

    // Reaction Speed: Better with more fingers and tablet/phone. optimal button size is 120-160%
    let reactionSpeed = 60;
    if (fingersPlay === "4") reactionSpeed += 25;
    else if (fingersPlay === "5") reactionSpeed += 30;
    else if (fingersPlay === "3") reactionSpeed += 15;
    else reactionSpeed += 5;

    if (buttonSize >= 120 && buttonSize <= 180) reactionSpeed += 10;
    if (deviceType === "tablet") reactionSpeed += 5;

    // Recoil Control
    let recoilControl = 70;
    if (adsSens >= 85 && adsSens <= 140) recoilControl += 20;
    else recoilControl -= Math.floor(Math.abs(110 - adsSens) * 0.25);
    if (gyroSens >= 280) recoilControl += 10;

    // Limits
    stability = Math.max(30, Math.min(99, stability));
    reactionSpeed = Math.max(40, Math.min(99, reactionSpeed));
    recoilControl = Math.max(30, Math.min(99, recoilControl));

    let grade = "B+ Balanced";
    const avg = (stability + reactionSpeed + recoilControl) / 3;
    if (avg >= 90) grade = "S+ Elite Pro";
    else if (avg >= 80) grade = "A+ Competitive";
    else if (avg >= 68) grade = "B+ Balanced";
    else grade = "C Training Needed";

    return { stability, reactionSpeed, recoilControl, grade };
  };

  const getSensitivityStabilityData = () => {
    const { stability, recoilControl } = getCalculatedMetrics();
    // Simulate stability over 6 seconds of a continuous firing burst
    return Array.from({ length: 7 }).map((_, second) => {
      // RecoilControl determines how well player counters drift.
      // If RecoilControl is low, stability takes a strong penalty as continuous firing duration proceeds.
      const decayPower = 11 - recoilControl / 10; // value from 1.1 to 8.0
      let actualStability = stability - decayPower * second * 1.5;

      // Introduce subtle wavy oscillation for realistic micro hand shake and device sway simulation
      const pollingOffset = isPollingActive
        ? Math.sin(pollingTick * 0.8 + second) * 3
        : 0;
      const sway = Math.sin(second * 1.6) * 2.5 + pollingOffset;
      actualStability = Math.round(
        Math.max(10, Math.min(100, actualStability + sway)),
      );

      // Reference line: Ideal static expert benchmark stability pattern
      let targetStability = 94 - 2.2 * second;
      const targetSway =
        Math.sin(second * 1.6) * 1.0 +
        (isPollingActive ? Math.sin(pollingTick * 0.4 + second) * 0.8 : 0);
      targetStability = Math.round(targetStability + targetSway);

      return {
        time: `${second} ثانية`,
        "الاستقرار الفعلي لإعداداتك": actualStability,
        "الاستقرار القياسي للأبطال": targetStability,
      };
    });
  };

  const handleShareAnalysis = () => {
    // Generate a unique report ID
    const reportId = `TAC-${Math.floor(Math.random() * 900000 + 100000)}`;
    
    // Create query parameters with current dynamic configs
    const params = new URLSearchParams();
    params.set("report", reportId);
    params.set("weapon", chartWeapon);
    params.set("scope", chartScope);
    params.set("ping", simulationPing);
    params.set("smoothing", String(chartSmoothing));
    params.set("recComp", String(recoilCompensation));
    params.set("showComp", String(showAverageComparison));

    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

    // Copy to clipboard
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        toast({
          title: "تم نسخ رابط التقرير التكتيكي!",
          description: `رابط التقرير الفريد (${reportId}) تم حفظه في الحافظة بنجاح، يمكنك الآن مشاركته مباشرة مع فريقك.`,
          variant: "default",
        });
      })
      .catch((err) => {
        console.error("Failed to copy link: ", err);
        toast({
          title: "فشل نسخ الرابط تلقائياً",
          description: `الرجاء نسخ الرابط التالي يدوياً: ${shareUrl}`,
          variant: "destructive",
        });
      });
  };

  const handleExportJSON = () => {
    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        reportId: `TAC-EXP-${Math.floor(Math.random() * 900000 + 100000)}`,
        config: {
          chartWeapon,
          chartScope,
          simulationPing,
          chartSmoothing,
          recoilCompensation,
          autoButtonSizeOpt,
          isPollingActive,
          showAverageComparison,
          showKDMetrics,
          showHeadshotMetrics,
          showSprayMetrics,
        },
        calculatedMetrics: getCalculatedMetrics(),
        historicalPerformanceData: getHistoricalPerformanceData(),
        tacticalRadarData: getTacticalRadarData(),
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(exportData, null, 2)
      )}`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonString);
      downloadAnchor.setAttribute("download", `tactical-analysis-${exportData.reportId}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      toast({
        title: "تم تصدير البيانات بنجاح!",
        description: "تم تحميل ملف إعدادات المحاكاة والبيانات التحليلية بصيغة JSON.",
        variant: "default",
      });
    } catch (err) {
      console.error("Failed to export JSON: ", err);
      toast({
        title: "فشل تصدير البيانات",
        description: "حدث خطأ أثناء محاولة توليد أو تحميل ملف JSON.",
        variant: "destructive",
      });
    }
  };

  const getHistoricalPerformanceData = () => {
    const baseKD =
      chartWeapon === "M416"
        ? 4.2
        : chartWeapon === "AKM"
          ? 3.8
          : chartWeapon === "M762"
            ? 3.5
            : 4.0;
    const modifier =
      chartScope === "red_dot"
        ? 1.1
        : chartScope === "3x"
          ? 1.25
          : chartScope === "4x"
            ? 1.15
            : 1.0;

    // Dynamic factors based on analysis settings tab
    const recoilFactor = 0.8 + recoilCompensation / 250; // scales from 0.8 to 1.2 (baseline 1.0 around 50%)
    const pingFactor =
      simulationPing === "low"
        ? 1.0
        : simulationPing === "medium"
          ? 0.92
          : 0.81;

    const liveKdJitter = isPollingActive
      ? Math.sin(pollingTick * 0.9) * 0.12
      : 0;
    const liveHsJitter = isPollingActive
      ? Math.round(Math.cos(pollingTick * 1.0) * 1.5)
      : 0;
    const liveSprayJitter = isPollingActive
      ? Math.round(Math.sin(pollingTick * 0.8) * 2.5)
      : 0;

    const avgKdJitter = isPollingActive
      ? Math.cos(pollingTick * 0.7) * 0.05
      : 0;
    const avgHsJitter = isPollingActive
      ? Math.round(Math.sin(pollingTick * 0.6) * 0.8)
      : 0;

    return [
      {
        month: "يناير",
        "معدل القتل بالنسبة للموت K/D": Number(
          (baseKD * 0.85 * recoilFactor * pingFactor).toFixed(2),
        ),
        "نسبة دقة الرأس Headshot %": Math.round(22 * recoilFactor * pingFactor),
        "معدل كفاءة الرش %": Math.round(65 * recoilFactor * pingFactor),
        "متوسط K/D لمجتمع اللاعبين": Number(
          (2.1 + avgKdJitter * 0.3).toFixed(2),
        ),
        "متوسط دقة الرأس للمجتمع %": 16 + avgHsJitter,
      },
      {
        month: "فبراير",
        "معدل القتل بالنسبة للموت K/D": Number(
          (baseKD * 0.9 * recoilFactor * pingFactor).toFixed(2),
        ),
        "نسبة دقة الرأس Headshot %": Math.round(24 * recoilFactor * pingFactor),
        "معدل كفاءة الرش %": Math.round(69 * recoilFactor * pingFactor),
        "متوسط K/D لمجتمع اللاعبين": Number(
          (2.15 + avgKdJitter * 0.4).toFixed(2),
        ),
        "متوسط دقة الرأس للمجتمع %": 17 + avgHsJitter,
      },
      {
        month: "مارس",
        "معدل القتل بالنسبة للموت K/D": Number(
          (baseKD * 0.98 * modifier * recoilFactor * pingFactor).toFixed(2),
        ),
        "نسبة دقة الرأس Headshot %": Math.round(26 * recoilFactor * pingFactor),
        "معدل كفاءة الرش %": Math.round(72 * recoilFactor * pingFactor),
        "متوسط K/D لمجتمع اللاعبين": Number(
          (2.2 + avgKdJitter * 0.5).toFixed(2),
        ),
        "متوسط دقة الرأس للمجتمع %": 17 + avgHsJitter,
      },
      {
        month: "أبريل",
        "معدل القتل بالنسبة للموت K/D": Number(
          (baseKD * 1.05 * modifier * recoilFactor * pingFactor).toFixed(2),
        ),
        "نسبة دقة الرأس Headshot %": Math.round(28 * recoilFactor * pingFactor),
        "معدل كفاءة الرش %": Math.round(78 * recoilFactor * pingFactor),
        "متوسط K/D لمجتمع اللاعبين": Number(
          (2.22 + avgKdJitter * 0.8).toFixed(2),
        ),
        "متوسط دقة الرأس للمجتمع %": 18 + avgHsJitter,
      },
      {
        month: "مايو",
        "معدل القتل بالنسبة للموت K/D": Number(
          (
            baseKD * 1.15 * modifier * recoilFactor * pingFactor +
            liveKdJitter * 0.4
          ).toFixed(2),
        ),
        "نسبة دقة الرأس Headshot %": Math.round(
          (29 + Math.round(liveHsJitter * 0.3)) * recoilFactor * pingFactor,
        ),
        "معدل كفاءة الرش %": Math.round(
          (83 + Math.round(liveSprayJitter * 0.3)) * recoilFactor * pingFactor,
        ),
        "متوسط K/D لمجتمع اللاعبين": Number((2.25 + avgKdJitter).toFixed(2)),
        "متوسط دقة الرأس للمجتمع %": 18 + avgHsJitter,
      },
      {
        month: "يونيو",
        "معدل القتل بالنسبة للموت K/D": Number(
          (
            baseKD * 1.22 * modifier * recoilFactor * pingFactor +
            liveKdJitter
          ).toFixed(2),
        ),
        "نسبة دقة الرأس Headshot %": Math.round(
          (31 + liveHsJitter) * recoilFactor * pingFactor,
        ),
        "معدل كفاءة الرش %": Math.round(
          (88 + liveSprayJitter) * recoilFactor * pingFactor,
        ),
        "متوسط K/D لمجتمع اللاعبين": Number(
          (2.3 + avgKdJitter * 1.2).toFixed(2),
        ),
        "متوسط دقة الرأس للمجتمع %": 19 + avgHsJitter,
      },
    ];
  };

  const getEstimatedKD = () => {
    const base =
      chartWeapon === "M416"
        ? 4.85
        : chartWeapon === "AKM"
          ? 4.15
          : chartWeapon === "M762"
            ? 3.9
            : 4.4;
    const jitter = isPollingActive ? Math.sin(pollingTick * 1.5) * 0.12 : 0;
    return (base + jitter).toFixed(2);
  };

  const getHeadshotRatio = () => {
    const base =
      chartScope === "red_dot"
        ? 32.4
        : chartScope === "3x"
          ? 28.5
          : chartScope === "4x"
            ? 26.0
            : 23.2;
    const jitter = isPollingActive ? Math.sin(pollingTick * 1.2) * 0.5 : 0;
    return `${(base + jitter).toFixed(1)}%`;
  };

  const getHitRegisterRate = () => {
    const base =
      chartWeapon === "M416"
        ? 81.2
        : chartWeapon === "AKM"
          ? 73.5
          : chartWeapon === "M762"
            ? 71.0
            : 78.4;
    const jitter = isPollingActive ? Math.cos(pollingTick * 1.6) * 0.7 : 0;
    return `${(base + jitter).toFixed(1)}%`;
  };

  const getAccuracyByDistanceData = () => {
    const m4Strength = [92, 85, 78, 62, 45];
    const akmStrength = [88, 70, 52, 35, 20];
    const m762Strength = [90, 72, 48, 30, 15];
    const scarStrength = [90, 82, 74, 58, 40];

    let source = m4Strength;
    if (chartWeapon === "AKM") source = akmStrength;
    else if (chartWeapon === "M762") source = m762Strength;
    else if (chartWeapon === "SCAR_L") source = scarStrength;

    const distModifier =
      chartScope === "red_dot"
        ? [1.1, 0.9, 0.6, 0.4, 0.2]
        : chartScope === "3x"
          ? [1.0, 1.1, 1.1, 0.9, 0.7]
          : chartScope === "4x"
            ? [0.9, 1.0, 1.15, 1.1, 0.8]
            : [0.7, 0.9, 1.0, 1.2, 1.1];

    const distances = ["50 متر", "100 متر", "150 متر", "200 متر", "300 متر"];
    return distances.map((dist, idx) => {
      let accuracy = source[idx] * distModifier[idx];
      if (isPollingActive) {
        const jitter = Math.sin(pollingTick * 1.1 + idx) * 4;
        accuracy += jitter;
      }
      accuracy = Math.round(Math.min(99, Math.max(10, accuracy)));
      const sprayTightness = Math.round(
        Math.min(99, Math.max(10, accuracy * 0.94)),
      );
      return {
        distance: dist,
        "دقة إصابة الهدف %": accuracy,
        "تجمع رذاذ الرصاص % (Spray Tightness)": sprayTightness,
      };
    });
  };

  const getWeaponTtkComparisonData = () => {
    // Standard base TTK arrays [Close, Mid, Long] in milliseconds
    const m4Ttk = [285, 390, 520];
    const akmTtk = [260, 420, 610];
    const m762Ttk = [240, 380, 560];
    const scarTtk = [310, 430, 580];

    const sTierGrozaTtk = [220, 310, 460];
    const aTierAvgTtk = [265, 395, 560];
    const bTierAvgTtk = [320, 440, 600];
    const cTierAvgTtk = [410, 550, 780];

    let currentTtk = m4Ttk;
    if (chartWeapon === "AKM") {
      currentTtk = akmTtk;
    } else if (chartWeapon === "M762") {
      currentTtk = m762Ttk;
    } else if (chartWeapon === "SCAR_L") {
      currentTtk = scarTtk;
    }

    const ranges = [
      { range: "المدى القريب (10m)", idx: 0 },
      { range: "المدى المتوسط (35m)", idx: 1 },
      { range: "المدى البعيد (75m)", idx: 2 },
    ];

    return ranges.map(({ range, idx }) => {
      const jitter = isPollingActive ? Math.round(Math.sin(pollingTick * 1.5 + idx) * 8) : 0;
      return {
        range,
        "السلاح المحدد": Math.max(100, currentTtk[idx] + jitter),
        "فئة النخبة (S-Tier)": sTierGrozaTtk[idx],
        "متوسط الفئة A": aTierAvgTtk[idx],
        "متوسط الفئة B": bTierAvgTtk[idx],
        "متوسط الفئة C": cTierAvgTtk[idx],
      };
    });
  };

  const getDualWeaponComparisonData = () => {
    const weaponSpecs = {
      M416: {
        ttk: [285, 390, 520],
        stability: [88, 75, 64],
      },
      AKM: {
        ttk: [260, 420, 610],
        stability: [70, 55, 38],
      },
      M762: {
        ttk: [240, 380, 560],
        stability: [65, 48, 32],
      },
      SCAR_L: {
        ttk: [310, 430, 580],
        stability: [92, 79, 67],
      },
    };

    const w1 = weaponSpecs[compareWeapon1] || weaponSpecs.M416;
    const w2 = weaponSpecs[compareWeapon2] || weaponSpecs.AKM;

    const ranges = [
      { range: "المدى القريب (10m)", idx: 0 },
      { range: "المدى المتوسط (50m)", idx: 1 },
      { range: "المدى البعيد (100m)", idx: 2 },
    ];

    return ranges.map(({ range, idx }) => {
      const jitterTtk = isPollingActive ? Math.round(Math.sin(pollingTick * 1.2 + idx) * 6) : 0;
      const jitterStab = isPollingActive ? Math.round(Math.cos(pollingTick * 1.1 + idx) * 2) : 0;

      return {
        range,
        w1Ttk: Math.max(100, w1.ttk[idx] + jitterTtk),
        w2Ttk: Math.max(100, w2.ttk[idx] - jitterTtk),
        w1Stability: Math.min(100, Math.max(10, w1.stability[idx] + jitterStab)),
        w2Stability: Math.min(100, Math.max(10, w2.stability[idx] - jitterStab)),
      };
    });
  };

  const getTacticalRadarData = () => {
    const weaponRecoilFactor =
      chartWeapon === "M416"
        ? 85
        : chartWeapon === "AKM"
          ? 60
          : chartWeapon === "M762"
            ? 55
            : 80;
    const weaponMobilityFactor =
      chartWeapon === "M416"
        ? 82
        : chartWeapon === "AKM"
          ? 78
          : chartWeapon === "M762"
            ? 80
            : 84;
    const scopeStabilityFactor =
      chartScope === "red_dot"
        ? 95
        : chartScope === "3x"
          ? 80
          : chartScope === "4x"
            ? 70
            : 60;

    const jitter1 = isPollingActive
      ? Math.round(Math.sin(pollingTick * 1.2 + 0) * 4.5)
      : 0;
    const jitter2 = isPollingActive
      ? Math.round(Math.sin(pollingTick * 1.2 + 1) * 4.5)
      : 0;
    const jitter3 = isPollingActive
      ? Math.round(Math.sin(pollingTick * 1.2 + 2) * 4.5)
      : 0;
    const jitter4 = isPollingActive
      ? Math.round(Math.sin(pollingTick * 1.2 + 3) * 4.5)
      : 0;
    const jitter5 = isPollingActive
      ? Math.round(Math.sin(pollingTick * 1.2 + 4) * 4.5)
      : 0;
    const jitter6 = isPollingActive
      ? Math.round(Math.sin(pollingTick * 1.2 + 5) * 4.5)
      : 0;

    return [
      {
        subject: "تلافي الارتداد",
        A: Math.max(10, Math.min(100, weaponRecoilFactor + jitter1)),
        fullMark: 100,
      },
      {
        subject: "تتبع الأهداف",
        A: Math.max(
          10,
          Math.min(
            100,
            Math.round(
              weaponMobilityFactor * (chartScope === "red_dot" ? 1.15 : 0.95),
            ) + jitter2,
          ),
        ),
        fullMark: 100,
      },
      {
        subject: "ثبات التصويب البعيد",
        A: Math.max(
          10,
          Math.min(
            100,
            Math.round(
              scopeStabilityFactor * (chartWeapon === "M416" ? 1.1 : 0.9),
            ) + jitter3,
          ),
        ),
        fullMark: 100,
      },
      {
        subject: "السرعة والرشاقة",
        A: Math.max(
          10,
          Math.min(100, (chartScope === "red_dot" ? 90 : 80) + jitter4),
        ),
        fullMark: 100,
      },
      {
        subject: "دقة التمركز",
        A: Math.max(
          10,
          Math.min(
            100,
            Math.round((weaponRecoilFactor + scopeStabilityFactor) / 2) +
              jitter5,
          ),
        ),
        fullMark: 100,
      },
      {
        subject: "القتال القريب",
        A: Math.max(
          10,
          Math.min(
            100,
            (chartWeapon === "M762" ? 95 : chartWeapon === "AKM" ? 90 : 82) +
              jitter6,
          ),
        ),
        fullMark: 100,
      },
    ];
  };

  const getSettingsAdvice = (
    gen: number,
    ads: number,
    gyro: number,
    btn: number,
    fin: string,
    dev: string,
    scope: string,
  ) => {
    let advice = "";
    if (dev === "tablet") {
      advice +=
        "💻 بما أنك تلعب على جهاز لوحي (iPad/iPad Pro) ذو الشاشة الكبيرة، فإن اتساع مجال الرؤية يسهل سحب الأزرار وتتبع الأهداف بالسكوبات الطويلة بشكل استباقي ومريح لليد.\n\n";
    } else if (dev === "pc") {
      advice +=
        "⌨️ نظام المحاكاة (Emulator) يتطلب حساسية كاميرا وسرعة دوران منخفضتين ومستقرتين لتعويض دقة حركة يد الماوس الفائقة مقارنةً بمحاكاة اللمس.\n\n";
    } else {
      advice +=
        "📱 للهواتف الذكية، الاعتماد الكامل على الرش باليد وتدوير الإبهام يحتاج حساسية أبعاد مرنة للالتفاف بنسبة 180 درجة في الثواني الحرجة.\n\n";
    }

    if (Number(fin) <= 2) {
      advice +=
        "👉 بما أنك تعتمد على 'إصبعين' فقط في اللعب، فإن تفعيل تدوير الكاميرا أثناء الالتفاف وإطلاق النار يتداخلان. ننصحك بالانتقال فوراً لـ 3 أو 4 أصابع لتخصيص أزرار الكراوتش والبيك بشكل منفصل وسريع لسرعة الـ Reflex.\n\n";
    } else {
      advice += `⚡ لعبك بـ [${fin} أصابع] يمنحك أفضلية كبرى في اللعب التنافسي والرش والبيك السريع والدودج المتناسق في الاشتباكات القريبة.\n\n`;
    }

    if (gyro < 220) {
      advice += `🎯 بالنسبة للـ Gyroscope: حساسيتك الحالية مقيدة (${gyro}٪). ننصحك بزيادة السرعة تدريجياً لـ 280٪ لتعتمد على إمالة المعصم في كبح الارتداد للأفل وتوجيه الرشاش تلقائياً بمرونة.\n\n`;
    } else if (gyro > 350) {
      advice += `🔥 حساسيتك للجيرسكوب فائقة وسريعة جداً (${gyro}٪). تمنحك رد فعل لحظي خارق للاستدارة، لكنها تتطلب يدين في غاية الثبات والتحكم الدقيق لمنع الارتجاج والاهتزاز وضياع الطلقات بالسكوبات المتوسطة.\n\n`;
    } else {
      advice += `🛡️ ضبط الجيروسكوب الحالي (${gyro}٪) متزن ومحترف للغاية. هو التوازن الهجين الأنسب للحفاظ على دقة الأيم ورصد الرأس بشكل مباشر.\n\n`;
    }

    if (btn > 165) {
      advice += `🔹 حجم أزرار التحكم كبير (${btn}٪). يسهل عليك سرعة النقر بدون لمس خاطئ، لكنه يحجب مساحة معتبرة من الشاشة الجانبية، مما يعيق رؤية الأعداء المباغتين؛ ننصح بإنقاص الحجم تدريجياً لـ 130٪ وزيادة الشفافية لـ 50٪.\n\n`;
    } else {
      advice += `✅ حجم أزرار التحكم الحالي (${btn}٪) ممتاز ومثالي للغاية ويوفر مساحة رصد ممتازة داخل الزون والاشتباكات المباشرة.\n\n`;
    }

    return (
      advice +
      "💡 اضغط على زر 'توليد مراجعة ذكاء اصطناعي مفصلة' أعلاه ليقوم المحلل العصبي المركزي بفحص المعاملات الحالية وتوليد تقرير استراتيجي مخصص لك في السحاب."
    );
  };

  const runRecoilSimulation = () => {
    if (recoilAnimationActive) return;
    setRecoilAnimationActive(true);
    setRecoilDots([]);

    let dots: { x: number; y: number }[] = [];
    let currentX = 0;
    let currentY = 0;
    let count = 0;

    const interval = setInterval(() => {
      if (count >= 25) {
        clearInterval(interval);
        setRecoilAnimationActive(false);
        return;
      }

      const { stability, recoilControl } = getCalculatedMetrics();

      // Scale variance relative to current metrics
      const horizontalRange = Math.max(4, (150 - stability) * 0.15);
      const verticalRange = Math.max(5, (150 - recoilControl) * 0.18);

      currentX += (Math.random() - 0.5) * horizontalRange;
      currentY -= (Math.random() * 0.45 + 0.1) * verticalRange; // spraying upwards

      dots.push({ x: currentX, y: currentY });
      setRecoilDots([...dots]);
      count++;
    }, 70);
  };

  return (
    <div className="pt-24 min-h-screen bg-[#020202] text-white relative overflow-hidden flex flex-col font-sans">
      {/* HUD Background elements */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
        <div
          className="absolute top-0 left-0 w-full h-full"
          style={{
            backgroundImage: `linear-gradient(#22c55e 1px, transparent 1px), linear-gradient(90deg, #22c55e 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10 flex-1 flex flex-col max-w-6xl pb-12">
        {/* Header Protocol */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 pt-8 text-center relative"
        >
          <button
            onClick={checkAiApi}
            className="absolute top-8 right-0 md:right-4 flex items-center gap-2 group"
          >
            <div
              className={`w-2 h-2 rounded-full ${
                apiStatus === "online"
                  ? "bg-primary"
                  : apiStatus === "offline"
                    ? "bg-red-500"
                    : apiStatus === "checking"
                      ? "bg-yellow-500 animate-spin"
                      : "bg-zinc-700"
              } transition-colors shadow-glow`}
            />
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-zinc-500 group-hover:text-primary transition-colors">
              {apiStatus === "unknown"
                ? "RUN_DIAGNOSTICS"
                : `SYSTEM_${apiStatus.toUpperCase()}`}
            </span>
          </button>

          <div className="inline-flex items-center gap-2 text-primary font-mono text-xs mb-2 bg-primary/5 px-4 py-1 rounded-full border border-primary/20">
            <Binary className="w-4 h-4" />
            <span>ESTABLISHING_TACTICAL_ANALYSIS_MODAL_V4.5</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-1 tracking-tighter italic uppercase text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            مركـز <span className="text-primary italic">التحليـل التقنـي</span>
          </h1>
          <p className="text-gray-500 font-mono text-[10px] uppercase tracking-[0.4em] mt-4">
            Neural Hub & Tactical Visualization Matrix
          </p>
        </motion.div>

        {/* Tactical Tab Switcher */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                if (
                  tab.id === "ai" ||
                  tab.id === "self_training" ||
                  tab.id === "charts" ||
                  tab.id === "services" ||
                  tab.id === "settings_customizer" ||
                  tab.id === "settings"
                ) {
                  setSelectedProtocol("analysis");
                } else if (tab.id === "owner") {
                  setSelectedProtocol("debug");
                }
              }}
              className={`relative flex items-center gap-3 px-8 py-4 rounded-2xl font-black italic uppercase tracking-tighter transition-all duration-500 overflow-hidden group ${
                activeTab === tab.id
                  ? "bg-primary text-black scale-105 shadow-[0_0_30px_rgba(34,197,94,0.3)]"
                  : "bg-zinc-900 border border-white/5 text-gray-400 hover:border-primary/40"
              }`}
            >
              <tab.icon
                className={`w-5 h-5 ${activeTab === tab.id ? "text-black" : "text-primary"}`}
              />
              <span className="relative z-10 font-black italic tracking-tighter uppercase">
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        {/* Tab Content Rendering */}
        <div className="flex-1 min-h-[600px] flex flex-col">
          <AnimatePresence mode="wait">
            {activeTab === "planner" && (
              <motion.div
                key="planner-tab"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col bg-zinc-900/40 backdrop-blur-3xl border border-white/5 rounded-[4rem] overflow-hidden p-8"
              >
                {plannerPhase === "chat" && (
                  <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-8">
                      <Cpu className="w-10 h-10 text-primary animate-pulse" />
                    </div>
                    <h2 className="text-3xl font-black italic tracking-tighter uppercase mb-4">
                      مصمم المخططات العصبية
                    </h2>
                    <p className="text-zinc-500 mb-10 leading-relaxed font-medium">
                      أدخل تفاصيل التحدي الذي تواجهه، وسيقوم الذكاء الاصطناعي
                      ببناء "مخطط تكتيكي" مرئي متكامل لحل المشكلة وتطوير أدائك.
                    </p>
                    <div className="w-full relative">
                      <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="مثال: أريد خطة لتطوير سرعة رد الفعل والمناورة في ليفيك"
                        className="h-16 bg-white/5 border-white/10 rounded-2xl px-8 focus:ring-primary text-lg transition-all"
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleGeneratePlan(input)
                        }
                      />
                      <Button
                        onClick={() => handleGeneratePlan(input)}
                        disabled={!input.trim() || isPending}
                        className="mt-6 w-full h-14 bg-primary text-black font-black italic tracking-widest uppercase rounded-2xl hover:scale-105 transition-all shadow-glow"
                      >
                        توليد المخطط الاستراتيجي [GENERATE]
                      </Button>
                    </div>
                  </div>
                )}

                {plannerPhase === "generating" && (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <div className="relative mb-12">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="w-48 h-48 rounded-full border-2 border-primary/20 border-t-primary shadow-[0_0_40px_rgba(34,197,94,0.1)]"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Binary className="w-12 h-12 text-primary animate-pulse" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-black italic tracking-tighter uppercase mb-2 animate-pulse text-primary">
                      تم تفعيل بروتوكول التصميم
                    </h3>
                    <p className="text-zinc-600 font-mono text-[10px] uppercase tracking-widest">
                      Constructing Neural Roadmap...
                    </p>
                  </div>
                )}

                {plannerPhase === "result" && generatedPlan && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex-1 flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl">
                          <Target className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black italic tracking-tighter uppercase leading-none">
                            {generatedPlan.title}
                          </h3>
                          <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-1">
                            Strategic Objective: {generatedPlan.objective}
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => setPlannerPhase("chat")}
                        variant="ghost"
                        className="text-zinc-500 hover:text-white"
                      >
                        <X size={20} className="ml-2" /> إغلاق المخطط
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
                      <div className="lg:col-span-2 space-y-4">
                        {generatedPlan.nodes.map((node: any, i: number) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.2 }}
                            className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden group hover:border-primary/30 transition-all"
                          >
                            <div
                              className={`absolute top-0 left-0 w-1 h-full ${
                                node.status === "critical"
                                  ? "bg-red-500"
                                  : node.status === "active"
                                    ? "bg-primary"
                                    : node.status === "secure"
                                      ? "bg-blue-500"
                                      : "bg-zinc-700"
                              }`}
                            />
                            <div className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0 text-zinc-500 font-mono text-xs">
                                {node.id}
                              </div>
                              <div>
                                <h4 className="text-lg font-black italic tracking-tighter uppercase mb-1">
                                  {node.title}
                                </h4>
                                <p className="text-sm text-zinc-400 font-medium leading-relaxed">
                                  {node.desc}
                                </p>
                              </div>
                              <div className="mr-auto">
                                <div
                                  className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                                    node.status === "critical"
                                      ? "bg-red-500/20 text-red-500 border border-red-500/30"
                                      : node.status === "active"
                                        ? "bg-primary/20 text-primary border border-primary/30"
                                        : "bg-white/5 text-zinc-500 border border-white/10"
                                  }`}
                                >
                                  {node.status}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      <div className="space-y-6">
                        <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8">
                          <h4 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-6">
                            مؤشرات الأداء المستهدفة
                          </h4>
                          <div className="space-y-6">
                            {generatedPlan.metrics.map((m: any, i: number) => (
                              <div key={i} className="space-y-2">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                  <span className="text-zinc-500">
                                    {m.label}
                                  </span>
                                  <span className="text-primary">
                                    {m.value}%
                                  </span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${m.value}%` }}
                                    transition={{
                                      duration: 1,
                                      delay: 0.5 + i * 0.2,
                                    }}
                                    className="h-full bg-primary"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-primary/5 border border-primary/20 rounded-[2.5rem] p-8 relative overflow-hidden">
                          <Zap className="absolute -bottom-6 -right-6 text-primary/10 w-32 h-32" />
                          <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-4">
                            توصية المحلل
                          </h4>
                          <p className="text-sm text-zinc-300 font-medium leading-relaxed">
                            تم تصميم هذا المسار بناءً على التحليل العصبي
                            لبياناتك. الالتزام بالمراحل يضمن تطوراً حقيقياً خلال
                            48 ساعة.
                          </p>
                          <Button className="w-full mt-6 bg-primary text-black font-black uppercase italic tracking-widest rounded-xl text-xs h-12">
                            تحميل المخطط PDF
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Highly Beneficial Planner Video Tutorial Section */}
                <AnalysisVideoCard
                  tabId="planner"
                  title="التخطيط التكتيكي العصبي: لغة المراكز والمناورة العسكرية"
                  duration="15:30 دقيقة"
                  mentor="الكوتش هاني (HY Head Coach)"
                  embedUrl="https://www.youtube.com/embed/pCH6A53Isc8"
                  description="تعلّم التموقع الاستراتيجي وتحويل المراكز ومحاكاة التحركات باستخدام المخطط العصبي الذكي. هذه الحصّة تشرح أسس اتخاذ القرارات السريعة وتغيير زوايا الهجوم للفريق لإرباك الخصم."
                  takeaways={[
                    "تحليل زوايا الخريطة وقراءة خط الزون (Safe Zone Rotations).",
                    "توزيع الأدوار أثناء المداهمة (Fragger, Support, IGL).",
                    "أساليب تمويه الأعداء وتطويق التجمعات السكنية."
                  ]}
                  initialExercises={[
                    "إعداد خطة تدوير زون واحدة كاملة مسبقاً في Erangel",
                    "تطبيق تكتيك الدعم الدفاعي لتأمين مؤخرة الفريق في 3 جولات متتالية",
                    "استدراج فريق كامل في منطقة بوستشينكي والانتصار بالمواجهة"
                  ]}
                />
              </motion.div>
            )}

            {activeTab === "self_training" && (
              <motion.div
                key="self-training-tab"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex flex-col"
              >
                <SelfTraining />
              </motion.div>
            )}

            {activeTab === "ai" && (
              <motion.div
                key="ai-tab"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 flex flex-col bg-zinc-900/40 backdrop-blur-3xl border border-white/5 rounded-[3.5rem] overflow-hidden"
              >
                {/* AI Chat Layout */}
                <div className="p-6 border-b border-white/5 bg-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 border-primary/20 flex items-center justify-center relative">
                      <BrainCircuit className="w-6 h-6 text-primary" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-ping opacity-75" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black italic uppercase leading-none text-primary">
                        HY ANALYSIS AI
                      </h3>
                      <p className="text-[10px] font-mono text-gray-500">
                        PROTOCOL: ANALYSIS_MODE_V4.5
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
                >
                  <AnimatePresence initial={false}>
                    {messages.map((msg, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[90%] md:max-w-[80%] rounded-3xl p-5 relative group ${
                            msg.role === "ai"
                              ? "bg-zinc-800/80 border border-white/5 rounded-tl-none font-medium"
                              : "bg-primary text-black font-black rounded-tr-none shadow-lg shadow-primary/20"
                          }`}
                        >
                          {msg.role === "ai" && msg.content && (
                            <div className="absolute -top-3 -left-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.content);
                                  toast({
                                    title: "تم النسخ",
                                    description: "تم نسخ النص إلى الحافظة",
                                  });
                                }}
                                className="bg-zinc-700 p-2 rounded-full hover:bg-zinc-600 shadow-xl"
                                title="نسخ النص"
                              >
                                <Copy size={14} className="text-white" />
                              </button>
                              <button
                                onClick={() => speak(msg.content, true)}
                                className="bg-zinc-700 p-2 rounded-full hover:bg-zinc-600 shadow-xl"
                                title="إعادة القراءة"
                              >
                                <Volume2 size={14} className="text-white" />
                              </button>
                            </div>
                          )}
                          {msg.image && (
                            <div className="mb-3 rounded-xl overflow-hidden border border-white/10">
                              <img
                                src={msg.image}
                                alt="User Upload"
                                className="w-full h-auto max-h-64 object-cover"
                                loading="lazy"
                                decoding="async"
                              />
                            </div>
                          )}
                          <div className="prose prose-invert prose-p:leading-relaxed prose-sm md:prose-base max-w-none">
                            {msg.role === "ai" &&
                            msg.content === "" &&
                            isPending &&
                            index === messages.length - 1 ? (
                              <div className="flex items-center gap-3">
                                <div className="flex gap-1">
                                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce delay-0" />
                                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce delay-150" />
                                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce delay-300" />
                                </div>
                                <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-widest">
                                  Processing Tactical Data...
                                </span>
                              </div>
                            ) : (
                              <ReactMarkdown>{msg.content}</ReactMarkdown>
                            )}
                          </div>

                          {/* Dynamic Settings Recommendation Trigger inside Chat */}
                          {msg.role === "ai" &&
                            msg.content &&
                            (msg.content.includes("حساسية") ||
                              msg.content.includes("إعدادات") ||
                              msg.content.includes("ازرار") ||
                              msg.content.includes("جيروسكوب") ||
                              msg.content.includes("حساسيه") ||
                              msg.content.includes("اعدادات")) && (
                              <div
                                className="mt-4 pt-3 border-t border-white/10 flex flex-col gap-2 text-right font-sans"
                                dir="rtl"
                              >
                                <p className="text-[10px] text-zinc-400 font-bold">
                                  💡 هل تريد تجربة الإعدادات ومحاكاة الارتداد
                                  وتخصيصها فوراً بمخطط تفاعلي وذكي؟
                                </p>
                                <Button
                                  onClick={() => {
                                    setActiveTab("settings_customizer");
                                    setSelectedProtocol("analysis");
                                    toast({
                                      title:
                                        "انتقلت لمُخصِّص الحساسية والأزرار 🚀",
                                      description:
                                        "قم بوضع قيمك الخاصة واصنع تقريراً تكتيكياً ومحاكاة فورية للارتداد.",
                                    });
                                  }}
                                  className="self-end bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 text-[10px] font-black italic rounded-xl px-4 py-1 h-8 flex items-center gap-1.5"
                                >
                                  <Sliders
                                    size={12}
                                    className="animate-pulse"
                                  />
                                  افتح مخصّص الحساسية والأزرار [OPEN_CUSTOMIZER]
                                </Button>
                              </div>
                            )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="p-6 bg-zinc-900/60 border-t border-white/5">
                  {imagePreview && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-4 relative inline-block"
                    >
                      <img
                        src={imagePreview}
                        className="h-20 w-20 object-cover rounded-xl border border-primary/40 shadow-glow"
                        alt="Preview"
                        loading="lazy"
                        decoding="async"
                      />
                      <button
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </motion.div>
                  )}
                  <form
                    onSubmit={handleSubmit}
                    className="flex gap-4 max-w-4xl mx-auto"
                  >
                    <div className="flex-1 relative">
                      <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="أدخل إحصائياتك أو سيناريو اللعب للتحليل..."
                        className="h-14 bg-black/40 border-white/10 rounded-2xl pl-24 pr-14 focus:ring-primary text-sm font-medium text-right"
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="p-2.5 hover:bg-white/5 rounded-xl transition-all text-primary hover:scale-110 active:scale-95 group relative"
                        >
                          <ImageIcon size={22} />
                          <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-[8px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">
                            إرفاق صورة
                          </span>
                        </button>
                        <div className="w-[1px] h-6 bg-white/10 mx-1" />
                      </div>
                      <Input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                      />
                      <Database className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5 pointer-events-none" />
                    </div>
                    <Button
                      type="submit"
                      disabled={isPending || (!input.trim() && !selectedImage)}
                      className="h-14 w-14 md:w-40 rounded-2xl bg-primary text-black hover:scale-105 transition-all"
                    >
                      {isPending ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <Zap className="w-5 h-5" />
                      )}
                    </Button>
                  </form>
                </div>

                {/* Highly Beneficial AI Video Tutorial Section */}
                <AnalysisVideoCard
                  tabId="ai"
                  title="مراجعة اللقطات ومواضع الخلل بالذكاء الاصطناعي"
                  duration="14:20 دقيقة"
                  mentor="الكوتش هاني (HY Head Coach)"
                  embedUrl="https://www.youtube.com/embed/5T8ZAn1VstY"
                  description="في هذه المحاضرة الحصرية من الكوتش هاني، سنستعرض بالتفصيل كيفية الاستفادة من المنظومة التحليلية المدعومة بالذكاء الاصطناعي لكشف الأخطاء التكتيكية والتحركات العمياء بالميدان."
                  takeaways={[
                    "تحليل مواضع الخلل في التغطية وسرعة رد الفعل باستخدام الذكاء الاصطناعي.",
                    "صياغة الملاحظات على اللقطات المسجلة وتنفيذ نصائح المساعد التكتيكي.",
                    "استخدام الخرائط الحرارية ومعدل البقاء لتصحيح التموقع."
                  ]}
                  initialExercises={[
                    "تسجيل لقطة واحدة لخطأ حركة ومشاركتها مع البوت التحليلي لتشخيصها",
                    "تنفيذ توجيه تكتيكي واحد مقترح من الذكاء الاصطناعي في خرائط التصنيف (Ranking Matches)",
                    "تحقيق البقاء حتى الدقائق الـ 5 الأخيرة في مباراتين متتاليتين بناءً على نصائح التموقع الذكي"
                  ]}
                />
              </motion.div>
            )}

            {activeTab === "settings_customizer" && (
              <motion.div
                key="settings-customizer-tab"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex flex-col gap-8 bg-zinc-900/40 backdrop-blur-3xl border border-white/5 rounded-[3.5rem] p-6 md:p-12 overflow-hidden text-right"
              >
                {/* Hub Header */}
                <div
                  className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-white/5"
                  dir="rtl"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center relative">
                      <Settings
                        className="w-8 h-8 text-primary animate-spin"
                        style={{ animationDuration: "8s" }}
                      />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-ping" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-black italic tracking-tighter uppercase text-white">
                        مُخصِّص الحساسية وتوزيع الأزرار الرقمي
                      </h2>
                      <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-1">
                        SENSITIVITY CALIBRATION ENGINE & PRO ASSISTANT [v4.8]
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
                    <Radio className="w-4 h-4 text-primary animate-pulse" />
                    <span>LIVE_SIMULATOR_ACTIVE</span>
                  </div>
                </div>

                <div
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-right items-stretch"
                  dir="rtl"
                >
                  {/* Left Column: Playstyle Config & User Inputs (Dashboard Grid Setup) */}
                  <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
                    <div className="bg-black/40 border border-white/5 rounded-[2.5rem] p-6 md:p-8 space-y-6 flex-1">
                      <div className="flex items-center justify-between pb-3 border-b border-white/5">
                        <h3 className="text-lg font-black italic text-primary flex items-center gap-2">
                          <Sliders className="w-5 h-5" /> ضبط المعالم التكتيكية
                        </h3>
                        <span className="text-[8px] font-mono select-none text-zinc-500 bg-white/5 px-2 py-1 rounded">
                          MANUAL_CALIBRATION_MODE
                        </span>
                      </div>

                      {/* General Camera Slider */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-bold font-mono">
                            <span className="text-gray-400">
                              حساسية الكاميرا العامة (General Camera)
                            </span>
                            <span className="text-primary font-black">
                              [{generalSens}%]
                            </span>
                          </div>
                          <input
                            type="range"
                            min="50"
                            max="300"
                            value={generalSens}
                            onChange={(e) =>
                              setGeneralSens(Number(e.target.value))
                            }
                            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary"
                          />
                        </div>

                        {/* ADS Slider */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-bold font-mono">
                            <span className="text-gray-400">
                              حساسية الـ ADS (Aim Down Sight)
                            </span>
                            <span className="text-primary font-black">
                              [{adsSens}%]
                            </span>
                          </div>
                          <input
                            type="range"
                            min="50"
                            max="300"
                            value={adsSens}
                            onChange={(e) => setAdsSens(Number(e.target.value))}
                            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary"
                          />
                        </div>

                        {/* Gyro Slider */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-bold font-mono">
                            <span className="text-gray-400">
                              سرعة الجيروسكوب (Gyroscope Sensitivity)
                            </span>
                            <span className="text-primary font-black">
                              [{gyroSens}%]
                            </span>
                          </div>
                          <input
                            type="range"
                            min="100"
                            max="400"
                            value={gyroSens}
                            onChange={(e) =>
                              setGyroSens(Number(e.target.value))
                            }
                            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary"
                          />
                        </div>

                        {/* Button Size Slider */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-bold font-mono">
                            <span className="text-gray-400">
                              حجم أزرار التحكم بالواجهة (HUD Button Size)
                            </span>
                            <span className="text-primary font-black flex items-center gap-1.5 ml-auto">
                              {autoButtonSizeOpt && (
                                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-sans">
                                  تلقائي محسّن
                                </span>
                              )}
                              [{buttonSize}%]
                            </span>
                          </div>
                          <input
                            type="range"
                            min="50"
                            max="250"
                            value={buttonSize}
                            disabled={autoButtonSizeOpt}
                            onChange={(e) =>
                              setButtonSize(Number(e.target.value))
                            }
                            className={`w-full h-1 bg-zinc-800 rounded-lg appearance-none accent-primary ${
                              autoButtonSizeOpt
                                ? "opacity-40 cursor-not-allowed"
                                : "cursor-pointer"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Fingers Layout Selection */}
                      <div className="space-y-3 text-right">
                        <label className="block text-xs font-mono text-gray-400 font-bold">
                          توزيع أصابع اللعب (Playstyle Fingers Config):
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {["2", "3", "4", "5"].map((finger) => (
                            <button
                              key={finger}
                              onClick={() => setFingersPlay(finger as any)}
                              className={`py-3 rounded-xl font-black text-sm transition-all border ${
                                fingersPlay === finger
                                  ? "bg-primary text-black border-primary"
                                  : "bg-zinc-900 border-white/5 text-zinc-400 hover:border-white/10"
                              }`}
                            >
                              {finger} أصابع
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Device Selection */}
                      <div className="space-y-3 text-right font-sans">
                        <label className="block text-xs font-mono text-gray-400 font-bold">
                          الجهاز المستخدم في الإشتباك والتسجيل:
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: "phone", label: "📱 هاتف ذكي" },
                            { id: "tablet", label: "📱 آيباد / تابلت" },
                            { id: "pc", label: "💻 محاكي كمبيوتر" },
                          ].map((dev) => (
                            <button
                              key={dev.id}
                              onClick={() => setDeviceType(dev.id as any)}
                              className={`py-3 px-2 rounded-xl text-xs font-bold transition-all border ${
                                deviceType === dev.id
                                  ? "bg-primary text-black border-primary"
                                  : "bg-zinc-900 border-white/5 text-zinc-400 hover:border-white/10"
                              }`}
                            >
                              {dev.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Recoil Shooter Simulator */}
                    <div className="bg-black/30 border border-white/5 rounded-[2.5rem] p-6 space-y-4 text-right">
                      <div
                        className="flex justify-between items-center flex-row-reverse"
                        dir="rtl"
                      >
                        <div>
                          <h3 className="text-sm font-black italic text-white text-right">
                            رادار محاكاة ارتداد السلاح التفاعلي
                          </h3>
                          <p className="text-[10px] text-zinc-500 font-mono text-right">
                            RECOIL INTEGRITY TRACING FIELD
                          </p>
                        </div>
                        <Button
                          onClick={runRecoilSimulation}
                          disabled={recoilAnimationActive}
                          className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 text-xs px-3 h-8 rounded-xl font-bold flex items-center gap-1"
                        >
                          <Target className="w-3.5 h-3.5" />
                          {recoilAnimationActive
                            ? "جاري الرش..."
                            : "إطلاق رشاش تجريبي [SPARK]"}
                        </Button>
                      </div>

                      <div className="relative aspect-[21/9] bg-black/80 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden">
                        {/* Radar Target Background */}
                        <div className="absolute w-32 h-32 rounded-full border border-zinc-800/60 flex items-center justify-center">
                          <div className="w-20 h-20 rounded-full border border-zinc-800/40 flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full border border-primary/20 flex items-center justify-center">
                              <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                            </div>
                          </div>
                        </div>
                        {/* Crosshairs */}
                        <div className="absolute left-0 w-full h-[0.5px] bg-zinc-800/50" />
                        <div className="absolute top-0 h-full w-[0.5px] bg-zinc-800/50" />

                        {/* Scanlines layer */}
                        <div className="absolute inset-0 bg-scanlines opacity-10 pointer-events-none" />

                        {/* Sprayed Bullets Plot */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          {recoilDots.map((dot, index) => (
                            <motion.div
                              key={index}
                              initial={{ scale: 3, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="absolute w-1.5 h-1.5 bg-yellow-500 rounded-full border border-black shadow-[0_0_8px_#f59e0b]"
                              style={{
                                transform: `translate(${dot.x}px, ${dot.y}px)`,
                              }}
                            />
                          ))}
                        </div>

                        {recoilAnimationActive && (
                          <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-red-950/40 border border-red-500/30 px-3 py-1 rounded-full text-red-500">
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                            <span className="text-[9px] font-mono font-black">
                              FIRING_BURST_TEST
                            </span>
                          </div>
                        )}

                        <div className="absolute bottom-3 right-4 text-[8px] font-mono text-zinc-500">
                          {`STABILITY_RATING: ${getCalculatedMetrics().stability}%`}
                        </div>
                      </div>
                      <p className="text-[10px] text-zinc-500 font-medium italic text-right">
                        * اختبار الارتداد يوضح لك نمط اهتزاز السلاح تلقائياً
                        بناءً على حساسيات الـ ADS والجيروسكوب لـ 25 طلقة لترى
                        الفروق في الاستقرار.
                      </p>
                    </div>
                  </div>

                  {/* Right Column: AI Analysis Output & Expert Guidance */}
                  <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
                    {/* AI Calibration Expert Review */}
                    <div className="bg-gradient-to-b from-[#22c55e]/10 to-transparent border border-primary/20 rounded-[2.5rem] p-6 md:p-8 space-y-6 relative overflow-hidden text-right flex-1 flex flex-col justify-between">
                      <Sparkles className="absolute -top-6 -left-6 text-primary/10 w-24 h-24 rotate-12 pointer-events-none" />
                      <div>
                        <div
                          className="flex items-center justify-between pb-3 border-b border-primary/10 flex-row-reverse"
                          dir="rtl"
                        >
                          <div className="text-right">
                            <h3 className="text-lg font-black italic text-primary flex items-center gap-2 justify-end">
                              <Cpu className="w-5 h-5 text-primary animate-pulse" />{" "}
                              التقييم الفوري ومؤشرات السيرفر
                            </h3>
                            <p className="text-[9px] font-mono text-zinc-500 uppercase">
                              Automated Expert Diagnosis
                            </p>
                          </div>
                          <div className="text-left">
                            <span className="text-[10px] font-mono text-zinc-500 uppercase block">
                              الدرجة التكتيكية:
                            </span>
                            <span className="text-xl font-black italic text-white tracking-widest">
                              {getCalculatedMetrics().grade}
                            </span>
                          </div>
                        </div>

                        {/* Instant Metrics Progress bars */}
                        <div className="space-y-4 mt-6">
                          {[
                            {
                              label: "ثبات التصويب والسكوبات (Aim Stability)",
                              value: getCalculatedMetrics().stability,
                            },
                            {
                              label: "سرعة الحركة ورد الفعل (Reaction Speed)",
                              value: getCalculatedMetrics().reactionSpeed,
                            },
                            {
                              label: "ثبات الرش والارتداد (Recoil Control)",
                              value: getCalculatedMetrics().recoilControl,
                            },
                          ].map((metric, i) => (
                            <div key={i} className="space-y-1.5 text-right">
                              <div className="flex justify-between text-[10px] font-black uppercase tracking-wider text-zinc-400 flex-row-reverse">
                                <span>{metric.label}</span>
                                <span className="text-primary font-mono">
                                  {metric.value}%
                                </span>
                              </div>
                              <div className="h-1.5 bg-black/60 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${metric.value}%` }}
                                  transition={{
                                    duration: 0.8,
                                    ease: "easeOut",
                                  }}
                                  className="h-full bg-primary"
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* AI Live Text Box */}
                        <div className="bg-black/60 border border-white/5 rounded-2xl p-5 relative mt-6">
                          <div className="absolute top-3 left-4 flex gap-1 items-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                            <span className="text-[8px] font-mono text-zinc-500">
                              AI_WALKTHROUGH
                            </span>
                          </div>
                          <h4 className="text-xs font-black text-primary font-mono mb-2 uppercase tracking-widest text-right">
                            مستشار الحساسية الذكي:
                          </h4>
                          <div className="text-xs text-zinc-300 leading-relaxed font-semibold text-right max-h-48 overflow-y-auto scrollbar-thin">
                            {isAnalysingSettings ? (
                              <div className="flex flex-col items-center justify-center py-6 gap-3">
                                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                <span className="text-[10px] font-mono text-primary animate-pulse">
                                  جاري استيراد الحساب والاتصال بالمحلل
                                  المركزي...
                                </span>
                              </div>
                            ) : (
                              <div className="whitespace-pre-line text-right">
                                {customizerAiFeedback}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-1 gap-3 mt-6">
                        {/* Cloud AI Audit Button */}
                        <Button
                          onClick={async () => {
                            setIsAnalysingSettings(true);
                            const promptText = `أنت خبير ضبط حساسية ببجي موبايل محترف ومستشار ألعاب Esports. حلل إعدادات المستخدم التالية بدقة تامة:
- حساسية الكاميرا: ${generalSens}%
- حساسية الـ ADS: ${adsSens}%
- حساسية الجيروسكوب: ${gyroSens}%
- حجم أزرار التحكم: ${buttonSize}%
- أسلوب اللعب المختار: ${fingersPlay} أصابع
- نوع الجهاز: ${deviceType}

يرجى إعطاء تقييم فوري تكتيكي دقيق لفرص الفوز ومنافسات الـ Close range والمواجهات البعيدة، وحدد العيوب المحتملة في ثبات الأيم بناءً على هذه القيم، واقترح ضبط دقيق يزيد من كفاءة ثبات السلاح وتخصيص المخطط. اكتب نصيحتك بأسلوب احترافي حماسي موجز ومباشر وممتاز باللغة العربية.`;

                            let resultText = "";
                            try {
                              await sendMessageStream(
                                promptText,
                                (chunk) => {
                                  resultText += chunk;
                                  setCustomizerAiFeedback(resultText);
                                },
                                (final) => {
                                  setIsAnalysingSettings(false);
                                  toast({
                                    title: "اكتمل تحليل إعدادات الحساسية",
                                    description:
                                      "قدم المستشار المركزي تقريره المتكامل بنجاح.",
                                  });
                                },
                                (err) => {
                                  setIsAnalysingSettings(false);
                                  setCustomizerAiFeedback(
                                    getSettingsAdvice(
                                      generalSens,
                                      adsSens,
                                      gyroSens,
                                      buttonSize,
                                      fingersPlay,
                                      deviceType,
                                      "red_dot",
                                    ),
                                  );
                                },
                              );
                            } catch (e) {
                              setIsAnalysingSettings(false);
                              setCustomizerAiFeedback(
                                getSettingsAdvice(
                                  generalSens,
                                  adsSens,
                                  gyroSens,
                                  buttonSize,
                                  fingersPlay,
                                  deviceType,
                                  "red_dot",
                                ),
                              );
                            }
                          }}
                          disabled={isAnalysingSettings}
                          className="w-full h-12 rounded-xl bg-primary text-black font-black uppercase italic tracking-wider text-xs hover:scale-102 transition-all shadow-glow"
                        >
                          <Sparkles className="w-4 h-4 mr-2" /> توليد مراجعة
                          ذكاء اصطناعي مفصلة [RUN_SETTINGS_AI_ANALYSIS]
                        </Button>

                        {/* Save Settings Button */}
                        <Button
                          onClick={saveUserSettings}
                          disabled={isSavingSettings}
                          className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase italic tracking-wider text-xs hover:scale-102 transition-all shadow-glow flex items-center justify-center gap-2 border border-emerald-500/30"
                        >
                          {isSavingSettings ? (
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                          ) : (
                            <Database className="w-4 h-4 text-white" />
                          )}
                          <span>حفظ الإعدادات في حسابي [SAVE_TACTICAL_SETTINGS]</span>
                        </Button>

                        <div className="grid grid-cols-2 gap-3">
                          {/* Fallback Static Fast Recalculation */}
                          <Button
                            onClick={() => {
                              const localAdvice = getSettingsAdvice(
                                generalSens,
                                adsSens,
                                gyroSens,
                                buttonSize,
                                fingersPlay,
                                deviceType,
                                "red_dot",
                              );
                              setCustomizerAiFeedback(localAdvice);
                              toast({
                                title: "معايرة محلية سريعة استباقية",
                                description: "تم تحديث المعايير المحلية بنجاح.",
                              });
                            }}
                            variant="outline"
                            className="w-full h-11 rounded-xl border-white/10 text-zinc-300 hover:text-white text-xs font-bold"
                          >
                            <RefreshCw className="w-3.5 h-3.5 mr-2 animate-spin-slow" />{" "}
                            إعادة حساب المعايير محلياً [FAST_RECALC]
                          </Button>

                          {/* Get Share Code Button */}
                          <Button
                            onClick={() => {
                              const generatedCode = `${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1 + Math.random() * 9)}072`;
                              navigator.clipboard.writeText(generatedCode);
                              toast({
                                title: "تم نسخ كود الحساسية والمخطط! 🚀",
                                description: `الكود: ${generatedCode} لتعيينه مباشرة داخل ببجي.`,
                              });
                            }}
                            className="w-full h-11 bg-zinc-800 text-white rounded-xl hover:bg-zinc-700 text-xs font-black flex items-center justify-center gap-2 border border-white/5"
                          >
                            <Copy className="w-3.5 h-3.5" /> احصل على كود
                            الحساسية والمخطط [GET_PUBG_CODE]
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Pro Video Tutorial Section */}
                    <div className="bg-black/40 border border-white/5 rounded-[2.5rem] p-6 space-y-4 text-right">
                      <div
                        className="flex items-center justify-between pb-3 border-b border-white/5 flex-row-reverse"
                        dir="rtl"
                      >
                        <div className="text-right">
                          <h3 className="text-sm font-black italic text-white text-right">
                            كيفية استخدام الأداة والتخصيص باحترافية
                          </h3>
                          <p className="text-[10px] text-zinc-500 font-mono text-right">
                            EDUCATIONAL VIDEO INTERACTION DECK
                          </p>
                        </div>
                        <span className="text-[9px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                          HD VIDEO DECK
                        </span>
                      </div>

                      {/* Cinematic simulated Video Player Frame */}
                      <div className="relative aspect-video bg-zinc-950 rounded-2xl overflow-hidden border border-white/10 flex flex-col items-center justify-center group shadow-2xl">
                        <div className="absolute inset-0 bg-scanlines opacity-10 pointer-events-none" />

                        {/* Video Chapter Simulated Visual */}
                        {activeVideoChapter === 1 ? (
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-zinc-900/40 to-black flex flex-col items-center justify-center p-4">
                            <div className="w-14 h-14 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center mb-3">
                              <Play className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                            </div>
                            <div className="text-center">
                              <h4 className="text-xs font-black text-white italic uppercase mb-1">
                                دليل معايرة الحساسية وتفادي الارتداد
                              </h4>
                              <p className="text-[9px] text-zinc-400 font-medium">
                                سلسلة احتراف ببجي موبايل - كوتش حمزاوي
                              </p>
                            </div>
                          </div>
                        ) : activeVideoChapter === 2 ? (
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-zinc-900/40 to-black flex flex-col items-center justify-center p-4">
                            <div className="w-14 h-14 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center mb-3">
                              <Play className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                            </div>
                            <div className="text-center">
                              <h4 className="text-xs font-black text-white italic uppercase mb-1">
                                التوزيع المثالي للأزرار وتخصيص الـ 4/5 أصابع
                              </h4>
                              <p className="text-[9px] text-zinc-400 font-medium">
                                سلسلة الـ HUD والـ Layout - كوتش حمزاوي
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-zinc-900/40 to-black flex flex-col items-center justify-center p-4">
                            <div className="w-14 h-14 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center mb-3">
                              <Play className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                            </div>
                            <div className="text-center">
                              <h4 className="text-xs font-black text-white italic uppercase mb-1">
                                سرعة رد الفعل والمناورات بالجيروسكوب
                              </h4>
                              <p className="text-[9px] text-zinc-400 font-medium">
                                دليل الالتفاف المتقدم والـ Close Range - كوتش
                                حمزاوي
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Custom Subtitles simulation */}
                        <div className="absolute bottom-10 left-4 right-4 text-center z-10 px-4 py-1.5 bg-black/60 rounded-xl border border-white/5 pointer-events-none select-none">
                          <p className="text-[10px] text-primary font-bold">
                            {activeVideoChapter === 1
                              ? "💡 كوتش حمزاوي: 'تأكد أن نسبة حساسية الـ ADS تكون قريبة للـ General لتوزيع ضغط الإبهام بالتصويب'"
                              : activeVideoChapter === 2
                                ? "💡 كوتش حمزاوي: 'حجم أزرار الحركة الأكبر يمنحك Joystick تفاعل سريع بمناورات الـ Jiggle'"
                                : "💡 كوتش حمزاوي: 'استخدم الجيروسكوب دائماً لثبات الأيم بدقة 100٪ أثناء الإطلاق البعيد بالرشاشات'"}
                          </p>
                        </div>

                        {/* Bottom Video HUD Panel */}
                        <div className="absolute bottom-0 inset-x-0 h-9 bg-zinc-900/95 border-t border-white/5 flex items-center justify-between px-4 z-20">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => {
                                setIsVideoPlaying(!isVideoPlaying);
                                toast({
                                  title: isVideoPlaying
                                    ? "تم إيقاف المقطع ومحاضرة المعايرة مؤقتاً"
                                    : "بدء تشغيل مقطع التخصيص التفاعلي 🎬",
                                  description: !isVideoPlaying
                                    ? "تابع خطوات التحكم خطوة بخطوة لوضع الإعدادات."
                                    : undefined,
                                });
                              }}
                              className="text-primary hover:text-white transition-colors"
                            >
                              {isVideoPlaying ? (
                                <Pause size={14} />
                              ) : (
                                <Play size={14} />
                              )}
                            </button>
                            <span className="text-[8px] font-mono text-zinc-400">
                              01:45 / 04:30
                            </span>
                          </div>
                          <div className="w-1/3 h-1 bg-zinc-800 rounded-full overflow-hidden relative">
                            <div
                              className="h-full bg-primary"
                              style={{ width: `${videoProgress}%` }}
                            />
                          </div>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-[8px] font-mono text-primary font-black uppercase">
                              {videoQuality} HD
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Tutorial Chapters List */}
                      <div className="space-y-2 text-right">
                        <span className="block text-[10px] font-black text-zinc-500 uppercase tracking-wider text-right">
                          سلسلة فصول هندسة الإعدادات:
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          {[
                            {
                              id: 1,
                              label: "1. ثبات الأيم والـ ADS",
                              icon: Target,
                            },
                            {
                              id: 2,
                              label: "2. تخصيص الأزرار HUD",
                              icon: Sliders,
                            },
                            {
                              id: 3,
                              label: "3. مناورات الجيروسكوب",
                              icon: Zap,
                            },
                          ].map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveVideoChapter(item.id);
                                setVideoProgress(
                                  item.id === 1 ? 45 : item.id === 2 ? 65 : 85,
                                );
                                toast({
                                  title: `تم نقل الفصل التعليمي لـ: ${item.label}`,
                                  description:
                                    "تحرك الخطوات التعليمية لتعلم الضبط فوراً.",
                                });
                              }}
                              className={`p-3 rounded-xl border flex items-center gap-2 text-right text-[10px] transition-all font-black ${
                                activeVideoChapter === item.id
                                  ? "bg-primary/20 border-primary text-primary font-black"
                                  : "bg-zinc-900 border-white/5 text-zinc-400 hover:border-white/10"
                              }`}
                            >
                              <item.icon className="w-3.5 h-3.5 shrink-0" />
                              <span className="leading-tight">
                                {item.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recharts Stability over Time Chart */}
                  <div
                    id="stability-chart-card"
                    className="lg:col-span-12 bg-black/40 border border-white/5 rounded-[2.5rem] p-6 md:p-8 space-y-6 text-right"
                  >
                    <div
                      className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-white/5 flex-row-reverse"
                      dir="rtl"
                    >
                      <div className="text-right">
                        <h3 className="text-lg font-black italic text-primary flex items-center gap-2 justify-end">
                          <Sliders className="w-5 h-5 text-primary" /> مخطط
                          تحليل استقرار الارتداد بمرور الوقت
                          [STABILITY_DECAY_CHART]
                        </h3>
                        <p className="text-[10px] text-zinc-500 font-mono text-right mt-1">
                          DYNAMIC REAL-TIME SPRAY PROFILE SIMULATOR
                        </p>
                      </div>
                      <div
                        className="flex items-center gap-4 text-xs font-bold"
                        dir="rtl"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
                          <span className="text-zinc-400">
                            الاستقرار الفعلي لإعداداتك
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-0.5 border-t-2 border-dashed border-zinc-500" />
                          <span className="text-zinc-400">
                            الاستقرار القياسي للأبطال
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="h-[280px] w-full mt-4" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={getSensitivityStabilityData()}
                          margin={{ top: 10, right: 15, left: -20, bottom: 5 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255, 255, 255, 0.05)"
                          />
                          <XAxis
                            dataKey="time"
                            stroke="rgba(255, 255, 255, 0.4)"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis
                            stroke="rgba(255, 255, 255, 0.4)"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            domain={[0, 100]}
                            unit="%"
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(10, 10, 10, 0.95)",
                              borderColor: "rgba(255, 255, 255, 0.1)",
                              borderRadius: "16px",
                              fontFamily: "sans-serif",
                              fontSize: "12px",
                              color: "#fff",
                            }}
                            cursor={{ stroke: "rgba(255, 255, 255, 0.08)" }}
                          />
                          <Line
                            type="monotone"
                            dataKey="الاستقرار الفعلي لإعداداتك"
                            stroke="#22c55e"
                            strokeWidth={3}
                            activeDot={{ r: 6 }}
                            dot={{ r: 3, fill: "#22c55e", strokeWidth: 0 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="الاستقرار القياسي للأبطال"
                            stroke="rgba(255, 255, 255, 0.3)"
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={{
                              r: 2,
                              fill: "rgba(255, 255, 255, 0.3)",
                              strokeWidth: 0,
                            }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    <div
                      className="flex flex-col md:flex-row items-center justify-between text-[11px] text-zinc-400 gap-4 pt-4 border-t border-white/5 font-sans"
                      dir="rtl"
                    >
                      <p className="text-right leading-relaxed max-w-2xl">
                        💡 <strong>ماذا يعني هذا المنحنى؟</strong> يوضح المنحنى
                        البياني مدى تراجع ثبات السلاح (Drift Stability) أثناء
                        إطلاق النار المتواصل لـ 6 ثوانٍ. عندما تكون حساسيتك
                        متناسقة محلياً، تظل نسبة الاستقرار الفعلي قريبة من خط
                        الأبطال القياسي الممتاز، مما يؤدي لنقاط تلافي اهتزاز
                        فائقة.
                      </p>
                      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 shrink-0 flex items-center gap-2">
                        <div className="text-right">
                          <span className="block text-[9px] text-zinc-500 font-bold">
                            تقييم الأثر التراكمي:
                          </span>
                          <span className="text-xs font-black text-primary">
                            {getCalculatedMetrics().stability >= 80
                              ? "ثبات مستدام وممتاز في الرش البعيد"
                              : "ضعف توازن حاد في الرش الطويل"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Highly Beneficial Sensitivity Video Tutorial Section */}
                <AnalysisVideoCard
                  tabId="settings_customizer"
                  title="دليل ضبط الحساسية الأمثل وأزرار التحكم باللعبة"
                  duration="18:40 دقيقة"
                  mentor="الكوتش هاني (HY Head Coach)"
                  embedUrl="https://www.youtube.com/embed/S_B7s0pMebg"
                  description="في هذا الجزء سنعالج مشاكل تشتت الطلقات، وسنشرح معايير تفصيلية لضبط حساسية الكاميرا وحساسية الـ ADS وحساسية الجيروسكوب للمبتدئين والمحترفين لضمان صفر ارتداد وإتقان تتبع الحركة السريعة بالأصابع الـ 4 والـ 5."
                  takeaways={[
                    "تحسين توجيه مخزن طلقات السلاح (Zero Recoil Spray).",
                    "آليات التحكم وحساسية الكاميرا وتكامل سرعة استجابة الشاشة.",
                    "ترتيب الأزرار الأنسب لإجراء الانحناء والانقضاض اللحظي."
                  ]}
                  initialExercises={[
                    "تعديل حساسية جيروسكوب السكوب 3x و4x بزيادة أو نقصان 15 درجة",
                    "إنجاز 100 طلقة تصفية في مستودع التدريب (TDM) بالتركيز الكامل على ثبات الحافة",
                    "تصوير لقطة فحص الارتداد ومقارنتها عبر مؤشر الثبات بالأكاديمية"
                  ]}
                />
              </motion.div>
            )}

            {activeTab === "charts" && (
              <motion.div
                key="charts-tab"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex-1 flex flex-col gap-8 bg-zinc-900/40 backdrop-blur-3xl border border-white/5 rounded-[3.5rem] p-6 md:p-12 overflow-hidden text-right"
              >
                {/* Header Matrix */}
                <div
                  className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-white/5"
                  dir="rtl"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center relative">
                      <TrendingUp className="w-8 h-8 text-primary animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-black italic tracking-tighter uppercase text-white">
                        تحليل بيانات الأداء والتدريب التكتي
                      </h2>
                      <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-1">
                        OPERATIONAL PERFORMANCE METRICS & TELEMETRY HUD
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
                    <Activity className="w-4 h-4 text-primary animate-pulse" />
                    <span>
                      {isPollingActive
                        ? "● LIVE_FEED_POLLING"
                        : "DATA_DASHBOARD_STABLE"}
                    </span>
                  </div>
                </div>

                {/* Stats Category Dropdown Selector */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-black/20 border border-white/5 rounded-3xl p-5" dir="rtl">
                  <div>
                    <h3 className="text-sm font-black italic text-white flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-primary" /> تصنيف مؤشرات الأداء والتشخيص:
                    </h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5">
                      قم بتبديل التصنيف النشط لعرض البيانات التفصيلية الخاصة بسلاحك وحركتك وسجل الجولات الأخيرة.
                    </p>
                  </div>
                  
                  {/* Styled Dropdown Container */}
                  <div className="relative w-full md:w-64">
                    <button
                      onClick={() => setIsStatsDropdownOpen(!isStatsDropdownOpen)}
                      className="w-full h-11 px-4 bg-zinc-950/60 hover:bg-zinc-900/80 border border-white/10 hover:border-white/20 text-white rounded-2xl flex items-center justify-between text-xs font-bold transition-all relative cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        {statsCategory === "performance" ? (
                          <>
                            <Target className="w-4 h-4 text-primary" />
                            <span>أداء الأسلحة (Weapon Performance)</span>
                          </>
                        ) : statsCategory === "movement" ? (
                          <>
                            <Activity className="w-4 h-4 text-primary animate-pulse" />
                            <span>مؤشرات الحركة (Movement Metrics)</span>
                          </>
                        ) : (
                          <>
                            <Binary className="w-4 h-4 text-primary" />
                            <span>سجل الجلسات (Session History)</span>
                          </>
                        )}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${isStatsDropdownOpen ? "rotate-180" : ""}`} />
                    </button>

                    <AnimatePresence>
                      {isStatsDropdownOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setIsStatsDropdownOpen(false)} 
                          />
                          <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.15 }}
                            className="absolute left-0 right-0 mt-2 bg-zinc-950/95 border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 p-1 divide-y divide-white/5 font-sans"
                          >
                            <button
                              onClick={() => {
                                setStatsCategory("performance");
                                setIsStatsDropdownOpen(false);
                              }}
                              className={`w-full text-right px-4 py-3 text-xs flex items-center gap-2 transition-all hover:bg-white/5 rounded-xl cursor-pointer ${statsCategory === "performance" ? "bg-primary/10 text-primary font-black animate-pulse" : "text-zinc-350"}`}
                            >
                              <Target className="w-4 h-4" />
                              <div className="flex flex-col text-right">
                                <span className="font-bold text-white">أداء الأسلحة (Weapon Performance)</span>
                                <span className="text-[9px] text-zinc-500 font-normal">دقّة الرأس ومعدل تسجيل الطلقات وتقدير الـ K/D</span>
                              </div>
                            </button>
                            <button
                              onClick={() => {
                                setStatsCategory("movement");
                                setIsStatsDropdownOpen(false);
                              }}
                              className={`w-full text-right px-4 py-3 text-xs flex items-center gap-2 transition-all hover:bg-white/5 rounded-xl cursor-pointer ${statsCategory === "movement" ? "bg-primary/10 text-primary font-black animate-pulse" : "text-zinc-350"}`}
                            >
                              <Activity className="w-4 h-4" />
                              <div className="flex flex-col text-right">
                                <span className="font-bold text-white">مؤشرات الحركة (Movement Metrics)</span>
                                <span className="text-[9px] text-zinc-500 font-normal">سرعة الانحناء والميلان وسرعات التنقل بالميدان</span>
                              </div>
                            </button>
                            <button
                              onClick={() => {
                                setStatsCategory("session");
                                setIsStatsDropdownOpen(false);
                              }}
                              className={`w-full text-right px-4 py-3 text-xs flex items-center gap-2 transition-all hover:bg-white/5 rounded-xl cursor-pointer ${statsCategory === "session" ? "bg-primary/10 text-primary font-black animate-pulse" : "text-zinc-350"}`}
                            >
                              <Binary className="w-4 h-4" />
                              <div className="flex flex-col text-right">
                                <span className="font-bold text-white">سجل الجلسات (Session History)</span>
                                <span className="text-[9px] text-zinc-500 font-normal">معدل الفوز وزمن البقاء وعدد المواجهات الأخيرة</span>
                              </div>
                            </button>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Bento Stats Grid */}
                <div
                  className="grid grid-cols-2 lg:grid-cols-4 gap-4"
                  dir="rtl"
                >
                  {statsCategory === "performance" && (
                    <>
                      {/* Weapon Performance Card 1 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("kd_ratio");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          ESTIMATED KD RATIO
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          {getEstimatedKD()}
                        </h3>
                        <span className="text-[9px] text-[#22c55e] font-sans block mt-1">
                          ▲ +0.45 الشهر الحالي
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Target className="w-10 h-10" />
                        </div>
                      </div>
                      
                      {/* Weapon Performance Card 2 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("headshot");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          HEADSHOT RATIO %
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          {getHeadshotRatio()}
                        </h3>
                        <span className="text-[9px] text-[#22c55e] font-sans block mt-1">
                          ▲ +2.1% تقدم المسار
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Award className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Weapon Performance Card 3 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("hit_reg");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          HIT REGISTER RATE
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          {getHitRegisterRate()}
                        </h3>
                        <span className="text-[9px] text-zinc-400 font-sans block mt-1">
                          متزامن مع نسبة الارتداد
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Binary className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Weapon Performance Card 4 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("playstyle");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          PLAYSTYLE RATING
                        </p>
                        <h3 className="text-2xl font-black italic text-primary mt-1">
                          {isPollingActive && pollingTick % 2 === 0
                            ? "S+ LIVE"
                            : "S+ Tier"}
                        </h3>
                        <span className="text-[9px] text-zinc-400 font-sans block mt-1">
                          تقييم تكتيكات الذكاء الاصطناعي
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Cpu className="w-10 h-10" />
                        </div>
                      </div>
                    </>
                  )}

                  {statsCategory === "movement" && (
                    <>
                      {/* Movement Card 1 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("agility");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          MOVEMENT AGILITY
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          {(92.4 + (isPollingActive ? Math.sin(pollingTick * 1.2) * 1.5 : 0)).toFixed(1)}%
                        </h3>
                        <span className="text-[9px] text-[#22c55e] font-sans block mt-1">
                          أداء الركض وتبديل الاتجاه
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Activity className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Movement Card 2 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("peek_speed");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          PEEK & LEAN SPEED
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          {(78 + (isPollingActive ? Math.cos(pollingTick * 1.5) * 4 : 0)).toFixed(0)}ms
                        </h3>
                        <span className="text-[9px] text-yellow-500 font-sans block mt-1">
                          تأخير استجابة التحكم العظمى
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Zap className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Movement Card 3 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("crouch_freq");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          CROUCH FREQUENCY
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          {(34.5 + (isPollingActive ? Math.sin(pollingTick * 0.8) * 1.2 : 0)).toFixed(1)}%
                        </h3>
                        <span className="text-[9px] text-zinc-400 font-sans block mt-1">
                          تحسين تفادي ضربات الرأس
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Shield className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Movement Card 4 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("vault_index");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-550 font-mono mt-4">
                          VAULT & CLIMB INDEX
                        </p>
                        <h3 className="text-2xl font-black italic text-primary mt-1">
                          {(1.45 + (isPollingActive ? Math.sin(pollingTick * 0.9) * 0.05 : 0)).toFixed(2)}s
                        </h3>
                        <span className="text-[9px] text-zinc-400 font-sans block mt-1">
                          سرعة اجتياز الحواجز بالميدان
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Sliders className="w-10 h-10" />
                        </div>
                      </div>
                    </>
                  )}

                  {statsCategory === "session" && (
                    <>
                      {/* Session Card 1 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("encounters");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          TACTICAL ENCOUNTERS
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          14 مواجهة
                        </h3>
                        <span className="text-[9px] text-zinc-400 font-sans block mt-1">
                          معدل 184 دقيقة لعب اليوم
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Binary className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Session Card 2 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("chicken_rate");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          CHICKEN DINNER RATE
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          {(28.5 + (isPollingActive ? Math.cos(pollingTick * 0.6) * 0.8 : 0)).toFixed(1)}%
                        </h3>
                        <span className="text-[9px] text-[#22c55e] font-sans block mt-1">
                          استقرار ممتاز بالمشاركة السنوية
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Award className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Session Card 3 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("total_kills");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-500 font-mono mt-4">
                          TOTAL KILLS RECORDED
                        </p>
                        <h3 className="text-2xl font-black italic text-white mt-1 group-hover:text-primary transition-colors">
                          242 تصفية
                        </h3>
                        <span className="text-[9px] text-zinc-400 font-sans block mt-1">
                          متوسط 17.2 قتيل بكل جلسة
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Target className="w-10 h-10" />
                        </div>
                      </div>

                      {/* Session Card 4 */}
                      <div className="bg-black/30 border border-white/5 rounded-3xl p-5 text-right relative overflow-hidden group hover:border-primary/30 hover:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-[0_12px_24px_-10px_rgba(234,179,8,0.06)] cursor-pointer transition-all duration-300">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSmartTip("survival_time");
                          }}
                          className="absolute top-4 left-4 text-[9px] font-black tracking-wider bg-primary/10 hover:bg-primary/25 text-primary px-2.5 py-1 rounded-full border border-primary/20 hover:border-primary/40 transition-all flex items-center gap-1 cursor-pointer z-10"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-primary" />
                          تلميح ذكي
                        </button>
                        <p className="text-[10px] text-zinc-550 font-mono mt-4">
                          AVG SURVIVAL TIME
                        </p>
                        <h3 className="text-2xl font-black italic text-primary mt-1">
                          {(18.4 + (isPollingActive ? Math.sin(pollingTick * 0.5) * 0.3 : 0)).toFixed(1)} دقيقة
                        </h3>
                        <span className="text-[9px] text-zinc-400 font-sans block mt-1">
                          بقاء تكتيكي فعال
                        </span>
                        <div className="absolute right-3 bottom-3 text-white/5 group-hover:text-primary/15 group-hover:scale-110 transition-all duration-300">
                          <Shield className="w-10 h-10" />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Control Parameters */}
                <div
                  className="bg-black/40 border border-white/5 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4"
                  dir="rtl"
                >
                  <div className="text-right">
                    <h3 className="text-sm font-black italic text-white">
                      🎛️ التفاعلية والمحاكاة التكتيكية:
                    </h3>
                    <p className="text-[10px] text-zinc-500">
                      اختر السلاح النشط والسكوب لترى تغير إحصائيات الدقة وتلافي
                      الارتداد في زمن العمل الحقيقي بالمخططات أدناه.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {/* Real-time Polling Toggle */}
                    <div className="flex bg-zinc-900 border border-white/10 rounded-2xl p-1 gap-1 items-center px-3">
                      <button
                        onClick={() => setIsPollingActive(!isPollingActive)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                          isPollingActive
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                            : "text-zinc-400 hover:text-zinc-200 border border-transparent"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${isPollingActive ? "bg-emerald-400 animate-ping" : "bg-zinc-600"}`}
                        />
                        {isPollingActive
                          ? "إيقاف التحديث التلقائي (LIVE ON)"
                          : "تفعيل التحديث تلقائياً (Real-Time Polling)"}
                      </button>
                    </div>
                    {/* Weapon selector */}
                    <div className="flex bg-zinc-900 border border-white/10 rounded-2xl p-1 gap-1">
                      {(["M416", "AKM", "M762", "SCAR_L"] as const).map((w) => (
                        <button
                          key={w}
                          onClick={() => setChartWeapon(w)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                            chartWeapon === w
                              ? "bg-primary text-black"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {w.replace("_", " ")}
                        </button>
                      ))}
                    </div>
                    {/* Scope selector */}
                    <div className="flex bg-zinc-900 border border-white/10 rounded-2xl p-1 gap-1">
                      {(["red_dot", "3x", "4x", "6x"] as const).map((sc) => (
                        <button
                          key={sc}
                          onClick={() => setChartScope(sc)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                            chartScope === sc
                              ? "bg-primary text-black"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {sc === "red_dot"
                            ? "نقطة حمراء"
                            : `${sc.toUpperCase()}`}
                        </button>
                      ))}
                    </div>

                    {/* Share Button representing the dynamic state URL generator */}
                    <button
                      onClick={handleShareAnalysis}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-l from-primary to-emerald-400 text-black hover:opacity-90 active:scale-95 text-xs font-black rounded-2xl transition-all shadow-[0_4px_20px_rgba(16,185,129,0.15)] border border-primary/20 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                      مشاركة التحليل
                    </button>

                    {/* Export JSON Button */}
                    <button
                      onClick={handleExportJSON}
                      className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white border border-white/10 hover:border-white/20 active:scale-95 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-primary" />
                      تصدير البيانات (JSON)
                    </button>
                  </div>
                </div>

                {/* Visualizations Grid */}
                <div
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-right items-stretch"
                  dir="rtl"
                >
                  {/* Trend Line chart (Historical progress) */}
                  <div className="lg:col-span-8 bg-black/40 border border-white/5 rounded-[2.5rem] p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-4 border-b border-white/5">
                        <h3 className="text-base font-black italic text-primary flex items-center gap-2">
                          <TrendingUp className="w-5 h-5" /> مسار استقرار وتحسن
                          الأداء (آخر 6 أشهر)
                        </h3>
                        <div className="flex items-center gap-3">
                          {/* Comparison against average user performance toggle */}
                          <button
                            onClick={() =>
                              setShowAverageComparison(!showAverageComparison)
                            }
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                              showAverageComparison
                                ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                                : "bg-zinc-900 text-zinc-400 border-white/5 hover:text-zinc-200"
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${showAverageComparison ? "bg-blue-400 animate-pulse" : "bg-zinc-650"}`}
                            />
                            مقارنة بمتوسط اللاعبين
                          </button>
                          <span className="text-[8px] font-mono text-zinc-500 hidden sm:inline">
                            REALTIME_PROGRESS_SERIES
                          </span>
                        </div>
                      </div>

                      <div className="h-[280px] w-full mt-6" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={getHistoricalPerformanceData()}
                            margin={{
                              top: 10,
                              right: 10,
                              left: -20,
                              bottom: 5,
                            }}
                          >
                            <defs>
                              <linearGradient
                                id="colorKD"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="5%"
                                  stopColor="#22c55e"
                                  stopOpacity={0.2}
                                />
                                <stop
                                  offset="95%"
                                  stopColor="#22c55e"
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="rgba(255, 255, 255, 0.05)"
                            />
                            <Legend
                              iconSize={8}
                              iconType="circle"
                              wrapperStyle={{
                                fontSize: "11px",
                                color: "#a1a1aa",
                                paddingTop: "10px",
                              }}
                            />
                            <XAxis
                              dataKey="month"
                              stroke="rgba(255, 255, 255, 0.4)"
                              fontSize={10}
                              tickLine={false}
                            />
                            <YAxis
                              stroke="rgba(255, 255, 255, 0.4)"
                              fontSize={10}
                              tickLine={false}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "rgba(10, 10, 10, 0.95)",
                                borderColor: "rgba(255, 255, 255, 0.1)",
                                borderRadius: "16px",
                                fontSize: "12px",
                                color: "#fff",
                              }}
                            />
                            {showKDMetrics && (
                              <Area
                                type={chartSmoothing ? "monotone" : "linear"}
                                dataKey="معدل القتل بالنسبة للموت K/D"
                                stroke="#22c55e"
                                fillOpacity={0.15}
                                fill="url(#colorKD)"
                                strokeWidth={3}
                                name="معدل القتل الفعلي (K/D)"
                              />
                            )}
                            {showAverageComparison && showKDMetrics && (
                              <Area
                                type={chartSmoothing ? "monotone" : "linear"}
                                dataKey="متوسط K/D لمجتمع اللاعبين"
                                stroke="#3b82f6"
                                fillOpacity={0.05}
                                fill="rgba(59, 130, 246, 0.05)"
                                strokeDasharray="4 4"
                                strokeWidth={2}
                                name="متوسط K/D لمجتمع اللاعبين"
                              />
                            )}
                            {showHeadshotMetrics && (
                              <Line
                                type={chartSmoothing ? "monotone" : "linear"}
                                dataKey="نسبة دقة الرأس Headshot %"
                                stroke="#eab308"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                name="نسبة دقة الرأس (Headshot %)"
                              />
                            )}
                            {showAverageComparison && showHeadshotMetrics && (
                              <Line
                                type={chartSmoothing ? "monotone" : "linear"}
                                dataKey="متوسط دقة الرأس للمجتمع %"
                                stroke="#ef4444"
                                strokeDasharray="4 4"
                                strokeWidth={2}
                                dot={{ r: 2 }}
                                name="متوسط دقة رأس المجتمع %"
                              />
                            )}
                            {showSprayMetrics && (
                              <Line
                                type={chartSmoothing ? "monotone" : "linear"}
                                dataKey="معدل كفاءة الرش %"
                                stroke="#a855f7"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                name="معدل كفاءة الرش %"
                              />
                            )}
                            <Legend
                              verticalAlign="top"
                              height={36}
                              iconType="circle"
                              wrapperStyle={{
                                fontSize: "10px",
                                direction: "rtl",
                              }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Comparison Toggle Options Panel */}
                      <div className="mt-4 p-4 bg-zinc-950/40 border border-white/5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-3 cursor-pointer group select-none">
                            <div className="relative">
                              <input
                                type="checkbox"
                                checked={showAverageComparison}
                                onChange={(e) =>
                                  setShowAverageComparison(e.target.checked)
                                }
                                className="sr-only peer"
                              />
                              <div className="w-9 h-5 bg-zinc-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-500/20 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500" />
                            </div>
                            <span className="text-xs font-bold text-zinc-350 group-hover:text-white transition-colors">
                              مقارنة بمتوسط اللاعبين
                            </span>
                          </label>
                        </div>
                        <div className="text-zinc-500 text-[10px] text-right md:max-w-md">
                          عند تفعيل هذا الخيار، سيتم رسم مسارات بيانية مقطعة تمثل متوسطات مجتمع اللاعبين المحترفين للمقارنة البصرية مع دقة التصويب ومعدل القتل الفعلي الحالي.
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5 text-[10px] text-zinc-500 leading-relaxed text-right mt-4">
                      * يوضح هذا المخطط تأثير الـ Muscle Memory وتوزيع الحساسية
                      على نسبة دقة القنص الرأسي والـ KD المتولد. ترشيح الحصيلة
                      يبين نموا عصبيا تراكميا ملحوظا بفضل الحفاظ على رتابة الـ
                      Sensitivity.
                    </div>
                  </div>

                  {/* Radar/Settings Tabbed Container (Tactical Config & Skill Profile) */}
                  <div className="lg:col-span-4 bg-black/40 border border-white/5 rounded-[2.5rem] p-6 flex flex-col justify-between">
                    <div>
                      {/* Sub-tabs header */}
                      <div className="flex items-center justify-between pb-4 border-b border-white/5">
                        <div className="flex bg-zinc-900 border border-white/10 rounded-2xl p-1 gap-1">
                          <button
                            onClick={() => setRadarCardTab("settings")}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                              radarCardTab === "settings"
                                ? "bg-primary text-black"
                                : "text-zinc-400 hover:text-white"
                            }`}
                          >
                            إعدادات التحليل
                          </button>
                          <button
                            onClick={() => setRadarCardTab("radar")}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                              radarCardTab === "radar"
                                ? "bg-primary text-black"
                                : "text-zinc-400 hover:text-white"
                            }`}
                          >
                            خريطة المهارة
                          </button>
                        </div>
                        <span className="text-[8px] font-mono text-zinc-500">
                          {radarCardTab === "settings"
                            ? "CHART_VIS_SETTINGS"
                            : "RADAR_PROFILE_MAP"}
                        </span>
                      </div>

                      {radarCardTab === "settings" ? (
                        /* settings Tab view */
                        <div className="space-y-5 mt-5">
                          {/* 1. Curve Smoothing */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-zinc-300">
                                تنعيم خطوط الرسم البياني (Curve Smoothing)
                              </span>
                              <button
                                onClick={() =>
                                  setChartSmoothing(!chartSmoothing)
                                }
                                className={`px-2 py-1 rounded-lg text-[10px] font-black tracking-widest transition-all ${
                                  chartSmoothing
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                    : "bg-zinc-850 text-zinc-550 border border-zinc-800"
                                }`}
                              >
                                {chartSmoothing ? "MONOTONE" : "LINEAR"}
                              </button>
                            </div>
                            <p className="text-[10px] text-zinc-500 leading-relaxed">
                              تغيير خوارزمية الرسم البياني لتصفية ذبذبة المعينات
                              الحركية المتولدة من المحاكاة.
                            </p>
                          </div>

                          {/* 2. Toggle Series Metric Selectors */}
                          <div className="space-y-2 pt-2 border-t border-white/5">
                            <span className="text-xs font-bold text-zinc-300 block mb-2">
                              المؤشرات المرئية للرسم البياني
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              {/* KD */}
                              <button
                                onClick={() =>
                                  setShowKDMetrics(!showKDMetrics)
                                }
                                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black transition-all border ${
                                  showKDMetrics
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                    : "bg-zinc-900/40 text-zinc-500 border-transparent hover:border-white/5"
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    showKDMetrics
                                      ? "bg-emerald-400"
                                      : "bg-zinc-650"
                                  }`}
                                />
                                معدل K/D
                              </button>
                              {/* Headshot */}
                              <button
                                onClick={() =>
                                  setShowHeadshotMetrics(!showHeadshotMetrics)
                                }
                                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black transition-all border ${
                                  showHeadshotMetrics
                                    ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                                    : "bg-zinc-900/40 text-zinc-500 border-transparent hover:border-white/5"
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    showHeadshotMetrics
                                      ? "bg-yellow-400"
                                      : "bg-zinc-650"
                                  }`}
                                />
                                دقة الرأس %
                              </button>
                              {/* Spray */}
                              <button
                                onClick={() =>
                                  setShowSprayMetrics(!showSprayMetrics)
                                }
                                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black transition-all border ${
                                  showSprayMetrics
                                    ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                                    : "bg-zinc-900/40 text-zinc-500 border-transparent hover:border-white/5"
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    showSprayMetrics
                                      ? "bg-purple-400"
                                      : "bg-zinc-650"
                                  }`}
                                />
                                كفاءة الرش %
                              </button>
                              {/* Average comparison integration */}
                              <button
                                onClick={() =>
                                  setShowAverageComparison(
                                    !showAverageComparison,
                                  )
                                }
                                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black transition-all border ${
                                  showAverageComparison
                                    ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                    : "bg-zinc-900/40 text-zinc-500 border-transparent hover:border-white/5"
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    showAverageComparison
                                      ? "bg-blue-400"
                                      : "bg-zinc-650"
                                  }`}
                                />
                                مقارنة المجتمع
                              </button>
                            </div>
                          </div>

                          {/* 3. Recoil Factor compensation simulation slider */}
                          <div className="space-y-2 pt-2 border-t border-white/5">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="text-zinc-300">
                                معامل تعويض الارتداد الحركي
                              </span>
                              <span className="text-primary font-mono">
                                [{recoilCompensation}%]
                              </span>
                            </div>
                            <input
                              type="range"
                              min="10"
                              max="90"
                              value={recoilCompensation}
                              onChange={(e) =>
                                setRecoilCompensation(Number(e.target.value))
                              }
                              className="w-full accent-primary bg-zinc-800 rounded-lg appearance-none h-1 cursor-ew-resize"
                            />
                            <p className="text-[9px] text-zinc-500 leading-normal">
                              محاكاة كفاءة جيروسكوب اللاعب أو حساسية اللمس في
                              تلافي قفز الرصاص العمودي والجانبي.
                            </p>
                          </div>

                          {/* 4. Network Simulation / Response Ping */}
                          <div className="space-y-2 pt-2 border-t border-white/5">
                            <span className="text-xs font-bold text-zinc-300 block mb-1">
                              وقت الاستجابة المستهدف للشبكة
                            </span>
                            <div className="flex bg-zinc-900 rounded-2xl p-1 gap-1">
                              {(["low", "medium", "high"] as const).map((p) => (
                                <button
                                  key={p}
                                  onClick={() => setSimulationPing(p)}
                                  className={`flex-1 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                                    simulationPing === p
                                      ? "bg-primary text-black"
                                      : "text-zinc-500 hover:text-white"
                                  }`}
                                >
                                  {p === "low"
                                    ? "20ms (ممتاز)"
                                    : p === "medium"
                                      ? "70ms (متوسط)"
                                      : "160ms (ضعيف)"}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* 5. Automatic Button Size Optimization */}
                          <div className="space-y-4 pt-4 border-t border-white/5">
                            <label className="flex items-center justify-between cursor-pointer group">
                              <span className="text-xs font-bold text-zinc-350 group-hover:text-white transition-colors">
                                تحسين الأزرار تلقائياً بحجم الشاشة
                              </span>
                              <div className="relative">
                                <input
                                  type="checkbox"
                                  id="auto-button-size-toggle"
                                  checked={autoButtonSizeOpt}
                                  onChange={(e) => setAutoButtonSizeOpt(e.target.checked)}
                                  className="sr-only peer"
                                />
                                <div className="w-9 h-5 bg-zinc-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/20 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                              </div>
                            </label>
                            <p className="text-[10px] text-zinc-500 leading-relaxed text-right">
                              تفعيل خوارزمية الضبط التلقائي لحجم الأزرار ليلائم أبعاد شاشة جهازك الحالية لتحسين دقة استجابة النقر والموضع.
                            </p>
                          </div>

                          {/* 6. Real-time Polling / Auto Refresh Toggle */}
                          <div className="space-y-4 pt-4 border-t border-white/5">
                            <label className="flex items-center justify-between cursor-pointer group">
                              <span className="text-xs font-bold text-zinc-350 group-hover:text-white transition-colors">
                                التحديث التلقائي اللحظي للرسم البياني
                              </span>
                              <div className="relative">
                                <input
                                  type="checkbox"
                                  id="auto-polling-toggle"
                                  checked={isPollingActive}
                                  onChange={(e) => setIsPollingActive(e.target.checked)}
                                  className="sr-only peer"
                                />
                                <div className="w-9 h-5 bg-zinc-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/20 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                              </div>
                            </label>
                            <p className="text-[10px] text-zinc-500 leading-relaxed text-right">
                              تفعيل عملية جلب وتحديث البيانات الفورية باستمرار لمحاكاة حية لمعدل القتل ودقة الرأس وكفاءة الرش أثناء اللعب.
                            </p>
                          </div>

                          {/* 7. AI Tactical Alerts Threshold Options */}
                          <div className="space-y-4 pt-4 border-t border-white/5">
                            <label className="flex items-center justify-between cursor-pointer group">
                              <span className="text-xs font-bold text-zinc-350 group-hover:text-white transition-colors">
                                تفعيل تنبيهات المساعد التكتيكي الذكي (AI)
                              </span>
                              <div className="relative">
                                <input
                                  type="checkbox"
                                  id="tactical-alert-toggle"
                                  checked={isTacticalAlertEnabled}
                                  onChange={(e) => setIsTacticalAlertEnabled(e.target.checked)}
                                  className="sr-only peer"
                                />
                                <div className="w-9 h-5 bg-zinc-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/20 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                              </div>
                            </label>
                            
                            {isTacticalAlertEnabled && (
                              <div className="space-y-4 pt-2 pb-1 bg-zinc-950/20 border border-white/5 rounded-2xl p-3 animate-fade-in text-right" dir="rtl">
                                {/* KD Threshold Slider */}
                                <div className="space-y-2">
                                  <div className="flex justify-between text-[11px] font-bold justify-items-stretch">
                                    <span className="text-zinc-400">
                                      عتبة التنبيه لمعدل القتل (K/D Threshold)
                                    </span>
                                    <span className="text-primary font-mono font-black text-left">
                                      [{kdThreshold.toFixed(1)}]
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min="1.0"
                                    max="6.0"
                                    step="0.1"
                                    value={kdThreshold}
                                    onChange={(e) => setKdThreshold(parseFloat(e.target.value))}
                                    className="w-full accent-primary bg-zinc-855 rounded-lg appearance-none h-1 cursor-ew-resize"
                                  />
                                </div>

                                {/* Accuracy Dashboard Threshold Slider */}
                                <div className="space-y-2">
                                  <div className="flex justify-between text-[11px] font-bold justify-items-stretch">
                                    <span className="text-zinc-400">
                                      عتبة التنبيه لدقة إصابة الرأس (Accuracy %)
                                    </span>
                                    <span className="text-primary font-mono font-black text-left">
                                      [{accuracyThreshold}%]
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min="10"
                                    max="50"
                                    step="1"
                                    value={accuracyThreshold}
                                    onChange={(e) => setAccuracyThreshold(parseInt(e.target.value))}
                                    className="w-full accent-primary bg-zinc-855 rounded-lg appearance-none h-1 cursor-ew-resize"
                                  />
                                </div>
                              </div>
                            )}
                            <p className="text-[10px] text-zinc-500 leading-relaxed text-right">
                              تلقي إشعارات فورية وتنبيهات تكتيكية عبر الشاشة فور تجاوز محاكاة اللعب لمعدلات الأداء المستهدفة والمحددة أعلاه.
                            </p>
                          </div>
                        </div>
                      ) : (
                        /* existing Radar Chart Tab view */
                        <div className="h-[280px] w-full mt-6" dir="ltr">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart
                              cx="50%"
                              cy="50%"
                              outerRadius="70%"
                              data={getTacticalRadarData()}
                            >
                              <PolarGrid stroke="rgba(255, 255, 255, 0.08)" />
                              <PolarAngleAxis
                                dataKey="subject"
                                stroke="rgba(255, 255, 255, 0.6)"
                                fontSize={9}
                              />
                              <PolarRadiusAxis
                                angle={30}
                                domain={[0, 100]}
                                stroke="rgba(255, 255, 255, 0.3)"
                                fontSize={8}
                              />
                              <Radar
                                name="القدرات التكتيكية"
                                dataKey="A"
                                stroke="#22c55e"
                                fill="#22c55e"
                                fillOpacity={0.25}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/5 text-[10px] text-zinc-500 leading-relaxed text-right mt-4">
                      {radarCardTab === "settings"
                        ? "هذه الإعدادات ديناميكية حيث تغير من رتابة معادلات الحساب الحركي الموجه لخطوط التحليل البياني فوريًا."
                        : "خلايا الرادار تتعدل تلقائياً بتغير الارتداد ومواصفات السلاح المختار لتقدم تمثيلاً بيانياً شامل لنقاط القوة والضعف في وضعيات الاشتباك."}
                    </div>
                  </div>

                  {/* Bar Chart: Accuracy over distance */}
                  <div className="lg:col-span-12 bg-black/40 border border-white/5 rounded-[2.5rem] p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-white/5">
                      <h3 className="text-base font-black italic text-primary flex items-center gap-2">
                        <Sliders className="w-5 h-5" /> دقة الرش وثبات وتراص
                        الرصاص الفعلي ضد المسافات المحددة
                      </h3>
                      <span className="text-[8px] font-mono text-zinc-500">
                        SPRAY_DISTANCE_ACCURACY_SIMULATOR
                      </span>
                    </div>

                    <div className="h-[260px] w-full mt-6" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={getAccuracyByDistanceData()}
                          margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255, 255, 255, 0.05)"
                          />
                          <XAxis
                            dataKey="distance"
                            stroke="rgba(255, 255, 255, 0.4)"
                            fontSize={10}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="rgba(255, 255, 255, 0.4)"
                            fontSize={10}
                            tickLine={false}
                            unit="%"
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(10, 10, 10, 0.95)",
                              borderColor: "rgba(255, 255, 255, 0.1)",
                              borderRadius: "16px",
                              fontSize: "12px",
                              color: "#fff",
                            }}
                          />
                          <Bar
                            dataKey="دقة إصابة الهدف %"
                            fill="#22c55e"
                            radius={[6, 6, 0, 0]}
                          />
                          <Bar
                            dataKey="تجمع رذاذ الرصاص % (Spray Tightness)"
                            fill="#10b981"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div
                      className="flex flex-col md:flex-row items-center justify-between text-[11px] text-zinc-400 gap-4 pt-4 border-t border-white/5 font-sans mt-4"
                      dir="rtl"
                    >
                      <p className="text-right leading-relaxed max-w-2xl">
                        💡 <strong>شرح ميكانيكي:</strong> يوضح هذا المخطط
                        الاستجابة الحركية لسلاحك ضد الأهداف البعيدة. لاحظ كيف
                        تنحدر دقة السلاح وتشتت الرذاذ طردياً بازدياد المسافة،
                        مما يجعل تحكمك بالجيروسكوب هو الحصن الفاصل للحفاظ على
                        ثبات الأيم وتلافي السحب الجانبي.
                      </p>
                      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 shrink-0 flex items-center gap-2">
                        <div className="text-right">
                          <span className="block text-[9px] text-zinc-500 font-bold">
                            تقييم المدى العملي الأقصى:
                          </span>
                          <span className="text-xs font-black text-primary">
                            {chartWeapon === "M416"
                              ? "حتى 150-200 متر بثبات مثالي"
                              : chartWeapon === "AKM"
                                ? "أقصى مسافة رش ثابتة 50-100 متر"
                                : "أقصى مسافة رش ثابتة 70-120 متر"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bar Chart: Weapon Time-to-Kill (TTK) Comparison */}
                  <div className="lg:col-span-12 bg-black/40 border border-white/5 rounded-[2.5rem] p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-white/5 flex-row-reverse" dir="rtl">
                      <div className="text-right">
                        <h3 className="text-base font-black italic text-primary flex items-center gap-2 justify-end">
                          <BrainCircuit className="w-5 h-5 text-primary" /> مقارنة زمن القضاء (TTK) ومستويات الأسلحة والـ Tiers
                        </h3>
                        <p className="text-[10px] text-zinc-500 font-mono text-right mt-1">
                          WEAPON TIME-TO-KILL (TTK) SIMULATION ANALYSIS (LOWER IS BETTER)
                        </p>
                      </div>
                      <span className="text-[8px] font-mono text-zinc-500">
                        WEAPON_TTK_TIER_COMPARE
                      </span>
                    </div>

                    <div className="h-[260px] w-full mt-6" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={getWeaponTtkComparisonData()}
                          margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255, 255, 255, 0.05)"
                          />
                          <XAxis
                            dataKey="range"
                            stroke="rgba(255, 255, 255, 0.4)"
                            fontSize={10}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="rgba(255, 255, 255, 0.4)"
                            fontSize={10}
                            tickLine={false}
                            unit="ms"
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(10, 10, 10, 0.95)",
                              borderColor: "rgba(255, 255, 255, 0.1)",
                              borderRadius: "16px",
                              fontSize: "12px",
                              color: "#fff",
                            }}
                          />
                          <Legend 
                            verticalAlign="top" 
                            height={36} 
                            iconType="circle"
                            wrapperStyle={{
                              fontSize: "10px",
                              direction: "rtl",
                              marginBottom: "10px"
                            }}
                          />
                          <Bar
                            name={`السلاح المحدد: ${chartWeapon.replace("_", " ")}`}
                            dataKey="السلاح المحدد"
                            fill="#eab308"
                            radius={[6, 6, 0, 0]}
                          />
                          <Bar
                            name="فئة النخبة (S-Tier Groza)"
                            dataKey="فئة النخبة (S-Tier)"
                            fill="#ef4444"
                            radius={[6, 6, 0, 0]}
                          />
                          <Bar
                            name="متوسط الفئة A (M4/AKM)"
                            dataKey="متوسط الفئة A"
                            fill="#22c55e"
                            radius={[6, 6, 0, 0]}
                          />
                          <Bar
                            name="متوسط الفئة B (SCAR-L) "
                            dataKey="متوسط الفئة B"
                            fill="#3b82f6"
                            radius={[6, 6, 0, 0]}
                          />
                          <Bar
                            name="متوسط الفئة C (Pistols)"
                            dataKey="متوسط الفئة C"
                            fill="#71717a"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div
                      className="flex flex-col md:flex-row items-center justify-between text-[11px] text-zinc-400 gap-4 pt-4 border-t border-white/5 font-sans mt-4"
                      dir="rtl"
                    >
                      <p className="text-right leading-relaxed max-w-2xl">
                        💡 <strong>توضيح تكتيكي (Time-to-Kill):</strong> يقيس هذا المؤشر الزمن المستغرق (بالميلي ثانية) للقضاء على الخصم عند إصابة كامل الطلقات في الصدر. <strong>كلما قلّ هذا الزمن (TTK) كلما كان السلاح أكثر فتكاً وسرعة في تصفية الأهداف.</strong> تلاحظ كيف يتغير أداء السلاح المحدد مقارنةً بالفئات الأخرى عند تبديل السلاح المختار أعلاه.
                      </p>
                      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 shrink-0 flex items-center gap-2">
                        <div className="text-right">
                          <span className="block text-[9px] text-zinc-500 font-bold">
                            تصنيف جودة وسرعة القضاء الحالية:
                          </span>
                          <span className="text-xs font-black text-primary">
                            {chartWeapon === "M762"
                              ? "فئة النخبة S (فتك فوري متفوق)"
                              : chartWeapon === "M416" || chartWeapon === "AKM"
                                ? "فئة متوزنة A (أداء رائع واعتمادي)"
                                : "فئة مخصصة B (تتطلب دقة تصويب تامة)"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dual Weapon Comparison Card */}
                  <div className="lg:col-span-12 bg-black/40 border border-white/5 rounded-[2.5rem] p-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between pb-4 border-b border-white/5 flex-row-reverse gap-4" dir="rtl">
                      <div className="text-right">
                        <h3 className="text-base font-black italic text-primary flex items-center gap-2 justify-end">
                          <Activity className="w-5 h-5 text-emerald-400" />
                          مقارنة تكتيكية فورية بين سلاحين متقدمين
                        </h3>
                        <p className="text-[10px] text-zinc-500 font-mono text-right mt-1">
                          DUAL-WEAPON TACTICAL COMPARISON: TIME-TO-KILL VS RECOIL STABILITY (REALTIME)
                        </p>
                      </div>
                      <span className="text-[8px] font-mono text-zinc-500">
                        WEAPON_TTK_VS_STABILITY
                      </span>
                    </div>

                    {/* Weapon Selectors for comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 bg-zinc-950/40 p-4 rounded-3xl border border-white/[0.03]" dir="rtl">
                      {/* Weapon 1 Selection */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-bold text-zinc-400 text-right flex items-center gap-1 justify-end">
                          <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                          اختر السلاح الأول (المستهدف بالتحليل):
                        </span>
                        <div className="flex bg-zinc-900 border border-white/5 rounded-2xl p-1 gap-1 w-full justify-between">
                          {(["M416", "AKM", "M762", "SCAR_L"] as const).map((w) => (
                            <button
                              key={`w1-${w}`}
                              onClick={() => setCompareWeapon1(w)}
                              className={`flex-1 px-3 py-2 rounded-xl text-xs font-black transition-all ${
                                compareWeapon1 === w
                                  ? "bg-primary text-black shadow-md shadow-primary/15"
                                  : "text-zinc-400 hover:text-white hover:bg-white/5"
                              }`}
                            >
                              {w.replace("_", " ")}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Weapon 2 Selection */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-bold text-zinc-400 text-right flex items-center gap-1 justify-end">
                          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span>
                          اختر السلاح الثاني (المقارن به):
                        </span>
                        <div className="flex bg-zinc-900 border border-white/5 rounded-2xl p-1 gap-1 w-full justify-between">
                          {(["M416", "AKM", "M762", "SCAR_L"] as const).map((w) => (
                            <button
                              key={`w2-${w}`}
                              onClick={() => setCompareWeapon2(w)}
                              className={`flex-1 px-3 py-2 rounded-xl text-xs font-black transition-all ${
                                compareWeapon2 === w
                                  ? "bg-orange-500 text-white shadow-md shadow-orange-500/15"
                                  : "text-zinc-400 hover:text-white hover:bg-white/5"
                              }`}
                            >
                              {w.replace("_", " ")}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Composed Chart representing both TTK and Recoil Stability */}
                    <div className="h-[320px] w-full mt-6" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={getDualWeaponComparisonData()}
                          margin={{ top: 20, right: 10, left: -10, bottom: 5 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255, 255, 255, 0.05)"
                          />
                          <XAxis
                            dataKey="range"
                            stroke="rgba(255, 255, 255, 0.4)"
                            fontSize={10}
                            tickLine={false}
                          />
                          {/* Left Axis: Time-to-Kill (ms) */}
                          <YAxis
                            yAxisId="left"
                            stroke="rgba(234, 179, 8, 0.7)"
                            fontSize={10}
                            tickLine={false}
                            unit="ms"
                            domain={[0, 800]}
                          />
                          {/* Right Axis: Recoil Stability (%) */}
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            stroke="rgba(34, 197, 94, 0.7)"
                            fontSize={10}
                            tickLine={false}
                            unit="%"
                            domain={[0, 100]}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(10, 10, 10, 0.95)",
                              borderColor: "rgba(255, 255, 255, 0.1)",
                              borderRadius: "16px",
                              fontSize: "12px",
                              color: "#fff",
                            }}
                          />
                          <Legend
                            verticalAlign="top"
                            height={36}
                            iconType="circle"
                            wrapperStyle={{
                              fontSize: "10px",
                              direction: "rtl",
                              marginBottom: "12px",
                            }}
                          />
                          {/* Bars for TTK (Left axis) - Grouped side-by-side */}
                          <Bar
                            yAxisId="left"
                            name={`زمن القضاء TTK: ${compareWeapon1.replace("_", " ")}`}
                            dataKey="w1Ttk"
                            fill="#eab308"
                            radius={[6, 6, 0, 0]}
                            barSize={18}
                          />
                          <Bar
                            yAxisId="left"
                            name={`زمن القضاء TTK: ${compareWeapon2.replace("_", " ")}`}
                            dataKey="w2Ttk"
                            fill="#f97316"
                            radius={[6, 6, 0, 0]}
                            barSize={18}
                          />
                          {/* Lines for Recoil Stability (Right axis) */}
                          <Line
                            yAxisId="right"
                            type="monotone"
                            name={`استقرار الارتداد %: ${compareWeapon1.replace("_", " ")}`}
                            dataKey="w1Stability"
                            stroke="#22c55e"
                            strokeWidth={3}
                            dot={{ r: 4, strokeWidth: 1 }}
                            activeDot={{ r: 6 }}
                          />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            name={`استقرار الارتداد %: ${compareWeapon2.replace("_", " ")}`}
                            dataKey="w2Stability"
                            stroke="#3b82f6"
                            strokeWidth={3}
                            dot={{ r: 4, strokeWidth: 1 }}
                            activeDot={{ r: 6 }}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Performance breakdown indicators & AI comparison verdict */}
                    <div
                      className="flex flex-col lg:flex-row items-stretch justify-between text-[11px] text-zinc-400 gap-4 pt-4 border-t border-white/5 font-sans mt-4"
                      dir="rtl"
                    >
                      <div className="flex-1 text-right">
                        <h4 className="text-xs font-bold text-white flex items-center gap-1 justify-end mb-1">
                          <Sparkles className="w-4 h-4 text-primary" />
                          توصية الذكاء الاصطناعي التكتيكية (AI Decision Matrix)
                        </h4>
                        <p className="leading-relaxed text-zinc-400">
                          {compareWeapon1 === compareWeapon2 ? (
                            "يرجى تحديد سلاحين مختلفين لعقد المقارنة واكتشاف الفروقات الجوهرية للرش والارتداد."
                          ) : (
                            <>
                              يقيس هذا المخطط المزدوج كفاءتين حاسمتين في ذات الوقت: 
                              <strong> زمن القضاء (TTK)</strong> بالأعمدة الصفراء والبرتقالية (الأقصر هو الأسرع قتلاً)، و<strong> استقرار التحكم بالارتداد</strong> بالخطوط الخضراء والزرقاء (الأعلى هو الأثبت).
                              <br />
                              <span className="text-primary font-bold block mt-1">
                                {compareWeapon1 === "M762" || compareWeapon2 === "M762" ? "⚠️ سلاح M762 يتميز بأسرع تصفية قريبة على حساب صعوبة الارتداد." : ""}
                                {compareWeapon1 === "M416" || compareWeapon2 === "M416" ? "🎯 سلاح M416 يمنحك التوازن الأفضل إطلاقاً في المسافات المتوسطة." : ""}
                                {compareWeapon1 === "AKM" || compareWeapon2 === "AKM" ? "💥 سلاح AKM يمتلك طلقات مدمرة وثقيلة مع تراجع التحكم بالكامل في الرذاذ البعيد." : ""}
                                {compareWeapon1 === "SCAR_L" || compareWeapon2 === "SCAR_L" ? "🛡️ سلاح SCAR-L يقدم ثباتاً وسهولة تحكم غير عادية ولكن بـ TTK أبطأ قليلاً." : ""}
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 shrink-0 flex flex-col justify-center min-w-[280px]">
                        <span className="text-[9px] text-zinc-500 font-bold block mb-1">
                          الخلاصة التكتيكية التفاعلية:
                        </span>
                        <div className="text-right">
                          <span className="text-xs font-black text-white block">
                            🏆 السلاح الأسرع فتكاً (TTK الأقل):
                          </span>
                          <span className="text-xs text-primary font-bold">
                            {compareWeapon1 === "M416" && compareWeapon2 === "AKM" && "AKM (بفارق 25ms في المواجهة المباشرة)"}
                            {compareWeapon1 === "M416" && compareWeapon2 === "M762" && "M762 (بفارق 45ms في المواجهة المباشرة)"}
                            {compareWeapon1 === "M416" && compareWeapon2 === "SCAR_L" && "M416 (أسرع بـ 25ms في القضاء)"}
                            {compareWeapon1 === "AKM" && compareWeapon2 === "M416" && "AKM (بفارق 25ms في المواجهة المباشرة)"}
                            {compareWeapon1 === "AKM" && compareWeapon2 === "M762" && "M762 (مكسب تلاحم لحظي)"}
                            {compareWeapon1 === "AKM" && compareWeapon2 === "SCAR_L" && "AKM (قوة نارية مطلقة)"}
                            {compareWeapon1 === "M762" && compareWeapon2 === "M416" && "M762 (بفارق 45ms في المواجهة المباشرة)"}
                            {compareWeapon1 === "M762" && compareWeapon2 === "AKM" && "M762 (مكسب تلاحم لحظي)"}
                            {compareWeapon1 === "M762" && compareWeapon2 === "SCAR_L" && "M762 (تصفية صاعقة وقريبة)"}
                            {compareWeapon1 === "SCAR_L" && compareWeapon2 === "M416" && "M416 (أسرع بـ 25ms في القضاء)"}
                            {compareWeapon1 === "SCAR_L" && compareWeapon2 === "AKM" && "AKM (قوة نارية مطلقة)"}
                            {compareWeapon1 === "SCAR_L" && compareWeapon2 === "M762" && "M762 (تصفية صاعقة وقريبة)"}
                            {compareWeapon1 === compareWeapon2 && "يرجى اختيار سلاحين مختلفين"}
                          </span>
                        </div>
                        <div className="text-right mt-2 pt-2 border-t border-white/5">
                          <span className="text-xs font-black text-white block">
                            🎯 السلاح الأكثر ثباتاً للمسافات:
                          </span>
                          <span className="text-xs text-emerald-400 font-bold">
                            {compareWeapon1 === "M416" && compareWeapon2 === "AKM" && "M416 (ثبات رائع وفارق شاسع)"}
                            {compareWeapon1 === "M416" && compareWeapon2 === "M762" && "M416 (ثبات فائق وسيطرة أفضل)"}
                            {compareWeapon1 === "M416" && compareWeapon2 === "SCAR_L" && "SCAR-L (أقصى مرونة واستقرار للرش)"}
                            {compareWeapon1 === "AKM" && compareWeapon2 === "M416" && "M416 (ثبات رائع وفارق شاسع)"}
                            {compareWeapon1 === "AKM" && compareWeapon2 === "M762" && "AKM (ثبات قليل ولكن أفضل من M762)"}
                            {compareWeapon1 === "AKM" && compareWeapon2 === "SCAR_L" && "SCAR-L (ثبات متفوق كلياً)"}
                            {compareWeapon1 === "M762" && compareWeapon2 === "M416" && "M416 (ثبات فائق وسيطرة أفضل)"}
                            {compareWeapon1 === "M762" && compareWeapon2 === "AKM" && "AKM (ثبات قليل ولكن أفضل من M762)"}
                            {compareWeapon1 === "M762" && compareWeapon2 === "SCAR_L" && "SCAR-L (فارق ثبات ضخم جداً)"}
                            {compareWeapon1 === "SCAR_L" && compareWeapon2 === "M416" && "SCAR-L (أقصى مرونة واستقرار للرش)"}
                            {compareWeapon1 === "SCAR_L" && compareWeapon2 === "AKM" && "SCAR-L (ثبات متفوق كلياً)"}
                            {compareWeapon1 === "SCAR_L" && compareWeapon2 === "M762" && "SCAR-L (فارق ثبات ضخم جداً)"}
                            {compareWeapon1 === compareWeapon2 && "يرجى اختيار سلاحين مختلفين"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Highly Beneficial Charts & Progress Video Tutorial Section */}
                <AnalysisVideoCard
                  tabId="charts"
                  title="البرنامج الأكاديمي: كيف تحلل مبيعات الجولات وترفع أدائك العام؟"
                  duration="16:15 دقيقة"
                  mentor="الكوتش هاني (HY Head Coach)"
                  embedUrl="https://www.youtube.com/embed/7Vv3y3cRInM"
                  description="شرح تخصصي معمق لربط البيانات وقياس منحنى التطور التكتيكي. في هذه المحاضرة سنتعلم كيف نربط بيانات معدلات الـ K/D، ونسب دقة الطلق بالرأس، ومعدلات الدوران الزاوي لتحويل نقاط ضعفك الفنية إلى قوتك الضاربة في البطولات الدولية والمحافل التنافسية."
                  takeaways={[
                    "دراسة ارتباط الكيل/ديث (K/D Correlation) بمستوى البقاء.",
                    "استخدام التحليل المستمر للمواجهات لتخفيض زمن مباغتة الخصوم.",
                    "ترجمة مخططات الارتداد الدقيقة لأفعال تصحيحية فورية."
                  ]}
                  initialExercises={[
                    "متابعة مخطط K/D بعد 5 مباريات تصنيف متتالية وتسجيل النتائج",
                    "استخلاص متوسط البقاء في الميدان لخصائص الدوران الزاوي",
                    "إرسال تحليل واحد مكتوب للمستويات إلى مدرب الأكاديمية للمراجعة"
                  ]}
                />
              </motion.div>
            )}




            {activeTab === "services" && (
              <div className="flex flex-col gap-8 w-full">
                <motion.div
                  key="services-tab"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {[
                    {
                      title: "تحليل مباراة كاملة",
                      desc: "سأقوم بمراجعة تسجيل لمباراة كاملة لك وتوضيح كل ثغرة تكتيكية وكل خطأ في الحركة مع اقتراح الحلول.",
                      price: "50$",
                      features: [
                        "Video Review",
                        "Voice Feedback",
                        "Tactical PDF",
                      ],
                      icon: Video,
                    },
                    {
                      title: "خطة التدريب الذهني",
                      desc: "تطوير رد فعلك النفسي والذهني تحت ضغط البطولات الكبرى وكيفية التعامل مع الـ Clutch.",
                      price: "75$",
                      features: [
                        "Mental Drills",
                        "Stress Management",
                        "1-on-1 Call",
                      ],
                      icon: Shield,
                    },
                    {
                      title: "بناء السكواد الاحترافي",
                      desc: "تحليل أدوار فريقك بالكامل (IGL, Entry Fragger, Sniper) وتوزيع المهام بناءً على قدراتهم.",
                      price: "120$",
                      features: [
                        "Team Synergy Analysis",
                        "Role Analysis",
                        "Scrim Strategy",
                      ],
                      icon: Award,
                    },
                  ].map((service, i) => (
                    <motion.div
                      key={service.title}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-zinc-900 border border-white/5 p-8 rounded-[3.5rem] hover:border-primary/50 transition-all duration-500 group flex flex-col shadow-xl"
                    >
                      <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center border border-primary/20 mb-8 group-hover:scale-110 transition-transform">
                        <service.icon className="w-8 h-8 text-primary shadow-glow" />
                      </div>
                      <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-4 group-hover:text-primary transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed mb-8 font-medium italic">
                        {service.desc}
                      </p>

                      <div className="space-y-3 mb-12">
                        {service.features.map((f) => (
                          <div
                            key={f}
                            className="flex items-center gap-2 text-[10px] font-mono text-gray-500 uppercase font-black"
                          >
                            <Zap size={10} className="text-primary" /> {f}
                          </div>
                        ))}
                      </div>

                      <div className="mt-auto flex items-center justify-between">
                        <div className="text-3xl font-black italic tracking-tighter text-white">
                          {service.price}
                        </div>
                        <Button
                          asChild
                          className="rounded-2xl bg-primary text-black font-black italic px-8 h-12 hover:scale-105 active:scale-95 transition-all"
                        >
                          <a
                            href="https://wa.me/201022186245"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            طلـب الخدمة{" "}
                            <ChevronRight size={16} className="ml-2" />
                          </a>
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Highly Beneficial Services Video Tutorial Section */}
                <AnalysisVideoCard
                  tabId="services"
                  title="خدمات التحليل الاحترافي وبناء العهدة المنافسة"
                  duration="12:15 دقيقة"
                  mentor="الكوتش هاني (HY Head Coach)"
                  embedUrl="https://www.youtube.com/embed/XyWnUun4jvs"
                  description="كيف تبني عهدة ومعدات احترافية لمواجهات بطولة ببجي للمحترفين. سنستعرض كيفية قيام الكوتش بتحليل المباريات ومراجعة تسجيلاتها لبناء ملف تشخيص كامل خاص بك."
                  takeaways={[
                    "خطوات طلب مراجعة مباراتك الفردية وبداية التشخيص المخصص.",
                    "تكوين الملف التحليلي ونمذجة إحصائيات الفريق (Squad Performance).",
                    "الاستفادة من خطط التقييم السريع للحركة والتفادي."
                  ]}
                  initialExercises={[
                    "تحضير لقطة فيديو واحدة مدتها 5 دقائق لأهم مواجهة معقدة واجهتها",
                    "طلب ملف استشارة حركة مجاني عبر خدمة التحليل الفوري لواتساب",
                    "مراجعة تقرير تشخيص الـ K/D الأخير الخاص بك وتدوين الأهداف للموسم الجديد"
                  ]}
                />
              </div>
            )}

            {activeTab === "settings" && (
              <motion.div
                key="settings-tab"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex-1 flex flex-col gap-8 bg-zinc-900/40 backdrop-blur-3xl border border-white/5 rounded-[3.5rem] p-6 md:p-12 overflow-hidden text-right"
              >
                {/* Header Matrix */}
                <div
                  className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-white/5"
                  dir="rtl"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center relative">
                      <Settings className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-black italic tracking-tighter uppercase text-white">
                        إعدادات المنظومة والذكاء التكتيكي
                      </h2>
                      <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-1">
                        SYSTEM CONFIGURATION & SIGNAL MATRIX CONTROLLER
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span>SYSTEM_ACTIVE_NODES: {isPollingActive ? "2" : "1"}/2</span>
                  </div>
                </div>

                {/* Main Settings Grid */}
                <div
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-right items-stretch"
                  dir="rtl"
                >
                  {/* Left Column: Controlling Options */}
                  <div className="lg:col-span-7 bg-black/40 border border-white/5 rounded-[2.5rem] p-8 flex flex-col justify-between space-y-8">
                    <div className="space-y-6">
                      <div className="border-b border-white/5 pb-4">
                        <h3 className="text-lg font-black italic text-white flex items-center gap-2">
                          <Sliders className="w-5 h-5 text-primary" /> تكوين تدفق البيانات (Data Flow)
                        </h3>
                        <p className="text-[11px] text-zinc-500 mt-1">
                          قم بضبط معايير جلب البيانات الحية والتحليل التلقائي لتحديث الرسوم البيانية.
                        </p>
                      </div>

                      {/* Polling Target Switcher */}
                      <div className="bg-zinc-950/40 border border-white/5 rounded-2xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm font-black text-white block">
                              التحديث التلقائي اللحظي (Real-Time Polling)
                            </span>
                            <span className="text-[10px] text-zinc-500 leading-relaxed block mt-1">
                              تفعيل عملية الجلب المستمر ومحاكاة البيانات الحية في لوحة الرسوم البيانية.
                            </span>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isPollingActive}
                              onChange={(e) => setIsPollingActive(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-zinc-850 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/20 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                          </label>
                        </div>

                        {/* Interval Slider */}
                        <div className="space-y-3 pt-3 border-t border-white/5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-zinc-400">فترة التحديث (Polling Interval)</span>
                            <span className="text-primary font-mono font-black bg-primary/10 px-3 py-1 rounded-lg">
                              {pollingInterval}ms
                            </span>
                          </div>
                          <input
                            type="range"
                            min="500"
                            max="5000"
                            step="100"
                            value={pollingInterval}
                            onChange={(e) => setPollingInterval(parseInt(e.target.value))}
                            disabled={!isPollingActive}
                            className={`w-full accent-primary bg-zinc-850 rounded-lg appearance-none h-1.5 cursor-ew-resize transition-opacity ${!isPollingActive ? "opacity-30 cursor-not-allowed" : "opacity-100"}`}
                          />
                          <div className="flex justify-between text-[9px] text-zinc-650 font-mono">
                            <span>500ms (سريع جداً)</span>
                            <span>5000ms (قليل الموارد)</span>
                          </div>
                        </div>
                      </div>

                      {/* Audio Analysis Feature Switch */}
                      <div className="border-b border-white/5 pb-4 pt-4">
                        <h3 className="text-lg font-black italic text-white flex items-center gap-2">
                          <Mic className="w-5 h-5 text-primary" /> ميزة التحليل الصوتي (Audio Analysis)
                        </h3>
                        <p className="text-[11px] text-zinc-500 mt-1">
                          تفعيل استلام الإشارات التكتيكية الصوتية وتحليل ترددات أصوات الرش لتقديم تعليقات تكتيكية لحظية.
                        </p>
                      </div>

                      <div className="bg-zinc-950/40 border border-white/5 rounded-2xl p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm font-black text-white block">
                              تفعيل معالجة الصوت التكتيكي بالذكاء الاصطناعي
                            </span>
                            <span className="text-[10px] text-zinc-500 leading-relaxed block mt-1">
                              يقوم النظام بمحاكاة التعلم من ذبذبات الميكروفون وتحليل الأصوات المحيطة ومطابقتها بملف الرش.
                            </span>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isAudioAnalysisEnabled}
                              onChange={(e) => {
                                setIsAudioAnalysisEnabled(e.target.checked);
                                toast({
                                  title: e.target.checked ? "🎤 تفعيل المنظومة الصوتية" : "🔇 إيقاف معالجة الصوت",
                                  description: e.target.checked 
                                    ? "تم تنشيط ميزة استقطاب وتحليل الترددات بنجاح" 
                                    : "تم تعليق كاشف الأصوات ومطابقة الرش اللفظي",
                                });
                              }}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-zinc-850 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/20 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] text-zinc-500 leading-relaxed border-t border-white/5 pt-4">
                      * ملاحظة: يتم تشفير تدفق البيانات الحية والتحليل الصوتي محلياً ومزامنتها عصبياً لتقليل معدل تأخير الاستجابة (Latency) وضمان عدم تأثر أداء الألعاب.
                    </div>
                  </div>

                  {/* Right Column: Visual Monitor & Telemetry Info */}
                  <div className="lg:col-span-5 flex flex-col justify-between bg-black/40 border border-white/5 rounded-[2.5rem] p-8 space-y-6">
                    <div>
                      <h3 className="text-base font-black italic text-primary flex items-center gap-2 mb-2">
                        <Activity className="w-5 h-5" /> مراقب الإشارة الذكي (Signal Monitor)
                      </h3>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        عرض توضيحي حوّاسوبي لتحليل التدفقات والذبذبات المغناطيسية لموجات ميكروفون اللعب والتشخيص العصبي.
                      </p>
                    </div>

                    {/* Dynamic Visualizer Area */}
                    <div className="flex-1 min-h-[180px] bg-zinc-950/80 border border-white/5 rounded-3xl p-6 flex flex-col justify-center items-center relative overflow-hidden">
                      {isAudioAnalysisEnabled ? (
                        <div className="flex flex-col items-center justify-center space-y-4 w-full">
                          {/* Animated Jumping Wavebars */}
                          <div className="flex items-end justify-center gap-1.5 h-16">
                            {[0.6, 1.2, 0.8, 1.5, 0.4, 1.1, 0.7, 1.4, 0.9, 0.5].map((val, idx) => (
                              <motion.div
                                key={idx}
                                animate={{
                                  height: ["20%", "95%", "20%"],
                                }}
                                transition={{
                                  duration: val,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                                }}
                                className="w-2.5 bg-primary rounded-full shadow-[0_0_12px_rgba(34,197,94,0.3)]"
                              />
                            ))}
                          </div>

                          <div className="text-center">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/20 text-primary font-mono text-[9px] font-black rounded-full border border-primary/30 animate-pulse">
                              <Radio className="w-2.5 h-2.5" /> AUDIO_STREAM_ACTIVE
                            </span>
                            <span className="block text-[10px] text-zinc-500 font-mono mt-1">
                              SENSITIVITY: 42dB | FORMAT: FLOAT32
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center space-y-3">
                          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center mx-auto text-zinc-650">
                            <VolumeX className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="block text-sm font-black text-zinc-500">
                              الكاشف الصوتي معطل
                            </span>
                            <span className="block text-[9px] text-zinc-650 font-mono uppercase mt-1">
                              SIGNAL_CHNL_OFFLINE
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Bottom status text */}
                      <div className="absolute bottom-3 left-3 right-3 flex justify-between text-[8px] font-mono text-zinc-650">
                        <span>LATENCY: 4.8ms</span>
                        <span>NODE_ID: CHNL_B0</span>
                      </div>
                    </div>

                    {/* Operational Telemetry Panel */}
                    <div className="bg-zinc-950/30 border border-white/5 rounded-2xl p-4 space-y-3">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-zinc-500 font-bold">بوابة المنظومة النشطة</span>
                        <span className="font-mono text-zinc-350">HY_STABLE_V4_5</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-zinc-500 font-bold">نمط معالجة الذكاء</span>
                        <span className="font-mono text-primary font-black">ONLINE_HEURISTIC</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-zinc-500 font-bold">مستوى دقة التوجيه العائم</span>
                        <span className="font-mono text-emerald-400 font-bold">DOUBLE_FP64</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Highly Beneficial Settings Video Tutorial Section */}
                <AnalysisVideoCard
                  tabId="settings"
                  title="منظومة الإعدادات التكتيكية وتوجيه المساعد التلقائي"
                  duration="10:50 دقيقة"
                  mentor="الكوتش هاني (HY Head Coach)"
                  embedUrl="https://www.youtube.com/embed/E-8U6R66-rA"
                  description="في هذا الشرح المبسط، يعرض الكوتش هاني معايير عمل المساعد الذكي وخدمات الرد الصوتي للمهام والتنبيهات الميدانية لضمان أقصى تغطية ومزامنة لقدرات اللاعب."
                  takeaways={[
                    "تفعيل التنبيهات المباشرة والتنبيه الصوتي للمهمات الموشكة.",
                    "تكامل بوابة الاستعلامات وتوجيهات الذكاء الاصطناعي التلقائية.",
                    "إدارة التقييم الأسبوعي ومشاركة سجل النتائج فوراً."
                  ]}
                  initialExercises={[
                    "تفعيل زر التنبيهات الصوتية في لوحة الإعدادات وتجربة رنين المهام",
                    "كتابة رد تجريبي واحد للتقييم الأسبوعي وحفظه كمسودة",
                    "مزامنة مؤشرات الحساسية الحالية في الخريطة السحابية للأكاديمية"
                  ]}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {activeSmartTip && SMART_TIPS_DATA[activeSmartTip] && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              {/* Backdrop overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveSmartTip(null)}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
              />
              
              {/* Modal card content */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", duration: 0.4 }}
                className="bg-zinc-950 border border-white/10 rounded-[2.5rem] p-6 md:p-8 w-full max-w-xl mx-auto z-10 relative overflow-hidden shadow-2xl text-right font-sans"
                dir="rtl"
              >
                {/* Neon top line highlighting the aesthetic theme */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-l from-primary via-[#eab308] to-primary/40" />

                {/* Header container */}
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black italic text-white">
                        {SMART_TIPS_DATA[activeSmartTip].title}
                      </h3>
                      <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mt-0.5">
                        RECRUIT LEVEL ANALYSIS & RECOMMENDATION
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveSmartTip(null)}
                    className="p-2 hover:bg-white/5 rounded-xl border border-white/0 hover:border-white/5 text-zinc-400 hover:text-white transition-all duration-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Pro stats comparison container */}
                <div className="bg-white/5 border border-white/5 rounded-3xl p-5 mb-6 text-right relative overflow-hidden group">
                  <span className="text-[9px] font-black tracking-widest bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full absolute top-4 left-4 font-mono uppercase">
                    PRO LEVEL
                  </span>
                  <h4 className="text-xs font-black text-white mb-2">
                     معيار المحترفين العالمي:
                  </h4>
                  <p className="text-xs leading-relaxed text-zinc-300">
                    {SMART_TIPS_DATA[activeSmartTip].proStats}
                  </p>
                </div>

                {/* Roadmap and advice list */}
                <div className="mb-6">
                  <h4 className="text-xs font-black text-white mb-3">
                    ✍️ الإرشادات التطبيقية فـوراً لتحسين المؤشر:
                  </h4>
                  <div className="space-y-3">
                    {SMART_TIPS_DATA[activeSmartTip].advice.map((item, index) => (
                      <div key={index} className="flex items-start gap-3 bg-black/20 border border-white/5 rounded-2xl p-3.5 hover:border-primary/20 transition-all duration-300">
                        <div className="w-5 h-5 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3" />
                        </div>
                        <p className="text-xs leading-relaxed text-zinc-300">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Importance & Footer controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-white/5">
                  <div className="text-right">
                    <span className="block text-[10px] text-zinc-500 font-bold">الأهمية التكتيكية:</span>
                    <span className="text-xs font-black text-primary">
                      {SMART_TIPS_DATA[activeSmartTip].importance}
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveSmartTip(null)}
                    className="h-10 px-6 bg-primary text-black font-black text-xs rounded-2xl hover:bg-primary/90 transition-all shadow-[0_4px_12px_rgba(234,179,8,0.2)] hover:shadow-[0_6px_16px_rgba(234,179,8,0.35)] cursor-pointer"
                  >
                    فهمت التوجيه، إغلاق
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="mt-16 flex items-center justify-between border-t border-white/5 pt-8 opacity-40">
          <div className="text-[9px] font-mono uppercase tracking-[0.5em]">
            SYSTEM_STATUS: NOMINAL
          </div>
          <div className="text-[9px] font-mono uppercase tracking-[0.5em]">
            LAST_DEPLOYMENT: {new Date().toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}
