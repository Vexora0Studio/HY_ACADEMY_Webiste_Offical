import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  Check,
  Zap,
  Crown,
  Rocket,
  MessageCircle,
  Edit3,
  Target,
  ShieldCheck,
  Users,
  Trophy,
  Activity,
  Map,
  RefreshCw,
  TrendingUp,
  LayoutGrid,
  ChevronRight,
  Sparkles,
  Info,
  ShoppingBag,
  Scale,
  ScrollText,
  Clock,
  Headphones,
  Lock,
  AlertTriangle,
  CheckCircle2,
  FileText,
  ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

import trainerProtocolImg from "@assets/5_1768835713662.png";
import mainPricingImg from "@assets/6_1768835713703.png";
import soloPlatinumImg from "@assets/8_1768835713720.png";
import iglServicesImg from "@assets/9_1768835713734.png";

// Individual training packages (original plans adapted)
const individualPlans = [
  {
    name: "تدريب اللاعبين الآيسبورت",
    image: soloPlatinumImg,
    desc: "برنامج متقدم مخصص لبناء عقلية ومهارة لاعبين محترفين. يشمل زيادة دقة التصويب، التمركز الذكي، وإتقان التحركات السريعة تحت الضغط الاستثنائي.",
    whatsapp: "https://wa.me/201022186245"
  },
  {
    name: "تأهيل اللاعبين للآيسبورت",
    image: trainerProtocolImg,
    desc: "بوابة عبورك إلى ساحات المنافسة والبطولات الاحترافية. نجهزك تكتيكياً وعقلياً عبر أنماط لعب خاصة وحروب ومواجهات افتراضية مكثفة.",
    whatsapp: "https://wa.me/201022186245"
  },
  {
    name: "التدريب الشخصي",
    image: mainPricingImg,
    desc: "جلسات تدريبية حصرية 1v1 مع كوتش حمزاوي مباشرة لمراجعة أدائك وتحليل الفيديوهات وتصحيح كامل العادات والثغرات وبناء مسار تطوير خاص بك.",
    whatsapp: "https://wa.me/201022186245"
  }
];

// Tactical maps for the Flight Lines simulator
const SIMULATOR_MAPS = [
  {
    id: "erangel",
    name: "مطار إيلاند (Erangel)",
    url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=720",
    desc: "السهول والمنعطفات الخضراء - مثالية للتدويرات المنتظمة والمحورية."
  },
  {
    id: "miramar",
    name: "رمال الصمت (Miramar)",
    url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=720",
    desc: "الهضاب والجبال الصحراوية المرتفعة - تتطلب خطوط تدوير صلبة وقناصة متمكنين."
  },
  {
    id: "sanhok",
    name: "الأدغال الاستوائية (Sanhok)",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=720",
    desc: "المتاهات والمسارات الضيقة - دراسة خطوط الطائرة هامة للغاية لتجنب الغدر."
  }
];

// Training Academy Official Rules & Regulations
const trainingRules = [
  {
    id: "punctuality",
    number: "01",
    title: "الالتزام بالمواعيد والانضباط",
    icon: Clock,
    color: "amber",
    borderColor: "border-amber-500/20 hover:border-amber-500/50",
    glowColor: "shadow-[0_0_25px_rgba(245,158,11,0.12)]",
    iconBg: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    badgeBg: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    tag: "الحضور والتوقيت",
    summary: "الحضور قبل موعد الجلسة بـ 5 إلى 10 دقائق وتجهيز الإعدادات لتفادي إضاعة وقت الحصة التدريبية.",
    rules: [
      "يجب على اللاعب التواجد داخل الديسكورد / الروم المخصص قبل موعد الجلسة بـ 5-10 دقائق.",
      "التأكد من تشغيل وتحديث اللعبة وكافة الإعدادات والبرامج المطلوبة مسبقاً قبل بدء الموعد.",
      "في حال التأخر لأكثر من 15 دقيقة بدون إشعار أو عذر مقبول، تُعتبر الجلسة ملغية ومحسوبة بالكامل."
    ]
  },
  {
    id: "hardware",
    number: "02",
    title: "الجاهزية التقنية وجودة الاتصال",
    icon: Headphones,
    color: "sky",
    borderColor: "border-sky-500/20 hover:border-sky-500/50",
    glowColor: "shadow-[0_0_25px_rgba(14,165,233,0.12)]",
    iconBg: "bg-sky-500/10 text-sky-400 border-sky-500/30",
    badgeBg: "bg-sky-500/10 text-sky-300 border-sky-500/20",
    tag: "العتاد والصوت",
    summary: "ضمان جودة ونقاء الصوت وثبات سرعة الإنترنت لتوفير تجربة تدريب سلسة وتواصل تكتيكي فوري.",
    rules: [
      "استخدام سماعة رأس تحتوي على مايكروفون واضح ونقي خالٍ من الصدى والتشويش والضوضاء المحيطة.",
      "التأكد من ثبات واستقرار سرعة الإنترنت (Ping مستقر) وتجنب أي تنزيلات أو بث أثناء وقت الحصة.",
      "توفير بيئة هادئة ومناسبة تضمن التركيز الذهني الكامل أثناء الشرح والمواجهات المباشرة."
    ]
  },
  {
    id: "ethics",
    number: "03",
    title: "الاحترام المتبادل والروح الرياضية",
    icon: ShieldCheck,
    color: "emerald",
    borderColor: "border-emerald-500/20 hover:border-emerald-500/50",
    glowColor: "shadow-[0_0_25px_rgba(16,185,129,0.12)]",
    iconBg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    badgeBg: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    tag: "السلوك والأخلاق",
    summary: "الالتزام بأعلى معايير الروح الرياضية والاحترام المتبادل بين الكوتش وجميع اللاعبين والزملاء.",
    rules: [
      "الاحترام التام لتوجيهات الكوتش وجميع الزملاء والخصوم داخل ساحات التدريب والرومات التنافسية.",
      "يُمنع منعاً باتاً التلفظ بأي ألفاظ غير لائقة، السخرية، أو السلوكيات السلبية (Toxicity).",
      "الالتزام بضبط النفس أثناء مراجعة الأخطاء والهزائم والتعامل معها بجدية واحترافية كفرص للتطور."
    ]
  },
  {
    id: "security",
    number: "04",
    title: "سرية الخطط والتكتيكات",
    icon: Lock,
    color: "rose",
    borderColor: "border-rose-500/20 hover:border-rose-500/50",
    glowColor: "shadow-[0_0_25px_rgba(244,63,94,0.12)]",
    iconBg: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    badgeBg: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    tag: "السرية والأمان",
    summary: "حماية التكتيكات الخاصة والملكية الفكرية لمناهج الأكاديمية وخطط الفرق التنافسية.",
    rules: [
      "تعتبر خطط التدوير (Rotations)، توزيع اللوت، والتمركزات ملكية خاصة للأكاديمية والسكواد.",
      "يُحظر تماماً نشر أو مشاركة تسجيلات الجلسات أو ملفات التحليل مع أي طرف خارجي دون موافقة مسبقة.",
      "تسريب أي خطط خاصة بالبطولات يعرض اللاعب للشطب النهائي والمباشر من الأكاديمية."
    ]
  },
  {
    id: "feedback",
    number: "05",
    title: "التنفيذ العملي وتقبل التقييم",
    icon: Target,
    color: "indigo",
    borderColor: "border-indigo-500/20 hover:border-indigo-500/50",
    glowColor: "shadow-[0_0_25px_rgba(99,102,241,0.12)]",
    iconBg: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
    badgeBg: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
    tag: "التطبيق والتطوير",
    summary: "التركيز والاستماع الجاد لملاحظات المدرب وتطبيق التعليمات التكتيكية داخل المباريات.",
    rules: [
      "تدوين الملاحظات التكتيكية الصادرة من المدرب والحرص على تطبيقها داخل المباريات اليومية.",
      "تقبل النقد التحليلي والتقييمات الفردية بإيجابية بهدف سد الثغرات ورفع الكفاءة التنافسية.",
      "إرسال مقاطع ولقطات الألعاب المطلوبة للمدرب في المواعيد المحددة للتحليل والمراجعة التكتيكية."
    ]
  },
  {
    id: "reschedule",
    number: "06",
    title: "سياسة الإلغاء وإعادة الجدولة",
    icon: AlertTriangle,
    color: "purple",
    borderColor: "border-purple-500/20 hover:border-purple-500/50",
    glowColor: "shadow-[0_0_25px_rgba(168,85,247,0.12)]",
    iconBg: "bg-purple-500/10 text-purple-400 border-purple-500/30",
    badgeBg: "bg-purple-500/10 text-purple-300 border-purple-500/20",
    tag: "التنسيق والاعتذار",
    summary: "تنظيم المواعيد ومراعاة وقت المدربين لضمان عدالة ومرونة الجدولة لجميع اللاعبين المشتركين.",
    rules: [
      "في حال الرغبة بالاعتذار أو تأجيل موعد الجلسة، يجب إبلاغ الكوتش قبل 24 ساعة كحد أدنى.",
      "يحق للاعب إعادة جدولة الجلسة بحد أقصى مرتين خلال الشهر التدريبي لتفادي تعطل جدول المدرب.",
      "حالات الطوارئ القاهرة يتم تقديرها بالتنسيق المباشر مع إدارة الأكاديمية والكوتش."
    ]
  }
];

export default function Pricing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = user?.email === "hamazamotaz@gmail.com" || user?.email === "hamzawy.owner@gmail.com";

  // Main navigation tab for training types
  const [activeTab, setActiveTab ] = useState<"individual" | "squad" | "addons" | "rules">("individual");

  // Individual sub-sections
  const [individualSubTab, setIndividualSubTab] = useState<"esport_player" | "qual_player" | "personal" | "train_igl" | "qual_igl">("esport_player");

  // Squad sub-sections
  const [squadSubTab, setSquadSubTab] = useState<"esport" | "mixed" | "esport_qualify">("esport");

  // Flight line visual simulator state
  const [selectedSimMap, setSelectedSimMap] = useState(SIMULATOR_MAPS[0]);
  const [simTool, setSimTool] = useState<"flight" | "rotation" | "danger">("flight");
  
  // Custom drawn interactive lines points list
  const [flightLine, setFlightLine] = useState<{ start: { x: number; y: number } | null, end: { x: number; y: number } | null }>({ start: null, end: null });
  const [rotationPaths, setRotationPaths] = useState<{ x: number; y: number }[]>([]);
  const [dangerZones, setDangerZones] = useState<{ x: number; y: number, r: number }[]>([]);
  const simCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const simContainerRef = useRef<HTMLDivElement | null>(null);

  // Redraw the simulator lines when dependencies change
  useEffect(() => {
    const canvas = simCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Reset size to matching container bounds
    const container = simContainerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    // Clear and draw background map image manually to avoid styling bugs
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw Flight Line (Yellow/Orange glowing path with arrow)
    if (flightLine.start && flightLine.end) {
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = "#f59e0b"; // glowing orange
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 8]); // dashed line
      
      // Draw flying trajectory line
      ctx.beginPath();
      ctx.moveTo(flightLine.start.x, flightLine.start.y);
      ctx.lineTo(flightLine.end.x, flightLine.end.y);
      ctx.stroke();

      // Start position marker
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(flightLine.start.x, flightLine.start.y, 6, 0, 2 * Math.PI);
      ctx.fill();

      // End position marker
      ctx.beginPath();
      ctx.arc(flightLine.end.x, flightLine.end.y, 6, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();

      // Buffer distance guideline lines (900m gliding corridor on both sides)
      ctx.save();
      ctx.strokeStyle = "rgba(245, 158, 11, 0.2)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 12]);
      
      const dx = flightLine.end.x - flightLine.start.x;
      const dy = flightLine.end.y - flightLine.start.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        const nx = -dy / len; // normal vector
        const ny = dx / len;
        const offset = 80; // visual representation of drop distance

        ctx.beginPath();
        ctx.moveTo(flightLine.start.x + nx * offset, flightLine.start.y + ny * offset);
        ctx.lineTo(flightLine.end.x + nx * offset, flightLine.end.y + ny * offset);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(flightLine.start.x - nx * offset, flightLine.start.y - ny * offset);
        ctx.lineTo(flightLine.end.x - nx * offset, flightLine.end.y - ny * offset);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw Rotation Path (Neon Green connected path representing squad movement directions)
    if (rotationPaths.length > 0) {
      ctx.save();
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#10b981"; // toxic neon green
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(rotationPaths[0].x, rotationPaths[0].y);
      for (let i = 1; i < rotationPaths.length; i++) {
        ctx.lineTo(rotationPaths[i].x, rotationPaths[i].y);
      }
      ctx.stroke();

      // Draw arrows or checkpoints along rotation line
      ctx.fillStyle = "#34d399";
      for (let i = 0; i < rotationPaths.length; i++) {
        ctx.beginPath();
        if (i === rotationPaths.length - 1) {
          // highlight current squad destination
          ctx.arc(rotationPaths[i].x, rotationPaths[i].y, 8, 0, 2 * Math.PI);
          ctx.fillStyle = "#10b981";
          ctx.fill();
        } else {
          ctx.arc(rotationPaths[i].x, rotationPaths[i].y, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Draw Danger Zones (glowing red circles)
    dangerZones.forEach((zone) => {
      ctx.save();
      ctx.fillStyle = "rgba(239, 68, 68, 0.15)";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#ef4444";
      
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.r, 0, 2*Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

  }, [flightLine, rotationPaths, dangerZones, selectedSimMap]);

  // Click on simulation canvas
  const handleSimCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = simCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (simTool === "flight") {
      // Step wise: if start hasn't been set, set start. If start is set but end isn't, set end. If both set, restart.
      if (!flightLine.start) {
        setFlightLine({ start: { x, y }, end: null });
        toast({
          title: "رسم خط الطيران",
          description: "تم تحديد نقطة الإقلاع، انقر في مكان آخر بالخريطة لتحديد خط الطيران.",
          variant: "default"
        });
      } else if (!flightLine.end) {
        setFlightLine(prev => ({ ...prev, end: { x, y } }));
        toast({
          title: "اكتمل خط الطيران ✈️",
          description: "تم رسم مسار خط الطيران البديل وحساب المدى التقديري بنجاح.",
          variant: "default"
        });
      } else {
        setFlightLine({ start: { x, y }, end: null });
      }
    } else if (simTool === "rotation") {
      // Append point to rotation array
      setRotationPaths(prev => [...prev, { x, y }]);
    } else if (simTool === "danger") {
      // Spawn standard tactical target / heavy action zone
      setDangerZones(prev => [...prev, { x, y, r: 40 }]);
    }
  };

  const handleClearSim = () => {
    setFlightLine({ start: null, end: null });
    setRotationPaths([]);
    setDangerZones([]);
    toast({
      description: "تم تنظيف ساحة محاكاة الخطوط والمسارات."
    });
  };

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white relative overflow-hidden" dir="rtl">
      {/* Tactical Background Visuals */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-scanlines opacity-[0.03]" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-emerald-500/5 blur-[150px] rounded-full" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        
        {/* TOP TITLE SECTION */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16 relative"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-primary text-[11px] font-black uppercase tracking-[0.4em] mb-8 shadow-[0_0_20px_rgba(34,197,94,0.1)]">
            <Target className="w-3.5 h-3.5" />
            منصة تطوير اللاعبين v4.2
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter italic uppercase leading-tight">
            بوابة <span className="text-primary italic">التدريــب</span> التكتيكـي
          </h1>
          
          <div className="flex items-center justify-center gap-6 mb-8">
            <div className="h-[2px] w-16 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.6em] whitespace-nowrap">HY STRATEGIC HUB</p>
            <div className="h-[2px] w-16 bg-gradient-to-l from-transparent via-primary/50 to-transparent" />
          </div>

          <p className="text-lg text-gray-300 max-w-2xl mx-auto font-medium leading-relaxed opacity-90">
            انضم إلى برامج ومناهج حمزاوي الذهبية واستعد لاكتساح اللوبي والبطولات. تدريب فردي متقدم وتوجيه متكامل للفرق والسكوادات.
          </p>

          {/* MAIN CATEGORIES TOGGLE TABS */}
          <div className="flex justify-center mt-12">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2 bg-zinc-900/90 border border-white/10 rounded-2xl w-full max-w-[880px]">
              <button
                type="button"
                onClick={() => setActiveTab("individual")}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-black italic tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  activeTab === "individual"
                    ? "bg-primary text-black shadow-glow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Activity className="w-4 h-4 shrink-0" />
                <span>برامج التدريب الفردي</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("squad")}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-black italic tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  activeTab === "squad"
                    ? "bg-primary text-black shadow-glow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>تدريب الفرق والسكوادات</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("addons")}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-black italic tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  activeTab === "addons"
                    ? "bg-primary text-black shadow-glow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>شراء إضافات</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("rules")}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-black italic tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  activeTab === "rules"
                    ? "bg-primary text-black shadow-glow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Scale className="w-4 h-4 shrink-0" />
                <span>قوانين التدريب</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* CONTROLLER SWITCH FOR ACTIVE TABS */}
        <AnimatePresence mode="wait">
          {activeTab === "individual" && (
            
            /* INDIVIDUAL TRAINING TAB (Interactive sections with sub-tabs) */
            <motion.div
              key="individual"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-16"
            >
              {/* SUB TABS FOR INDIVIDUAL CATEGORIES */}
              <div className="flex flex-col items-center justify-center space-y-4">
                <span className="text-xs text-zinc-500 font-extrabold tracking-widest uppercase">
                  أقسام التطوير الفردي التنافسي
                </span>
                <div className="flex flex-wrap justify-center gap-2 bg-black border border-white/5 p-1 rounded-2xl">
                  <button
                    onClick={() => setIndividualSubTab("esport_player")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      individualSubTab === "esport_player"
                        ? "bg-sky-500 text-black shadow-[0_0_15px_rgba(14,165,233,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Target className="w-4 h-4" />
                    <span>تدريب اللاعبين الآيسبورت</span>
                  </button>
                  <button
                    onClick={() => setIndividualSubTab("qual_player")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      individualSubTab === "qual_player"
                        ? "bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Rocket className="w-4 h-4" />
                    <span>تأهيل اللاعبين للآيسبورت</span>
                  </button>
                  <button
                    onClick={() => setIndividualSubTab("personal")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      individualSubTab === "personal"
                        ? "bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Crown className="w-4 h-4" />
                    <span>التدريب الشخصي</span>
                  </button>
                  <button
                    onClick={() => setIndividualSubTab("train_igl")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      individualSubTab === "train_igl"
                        ? "bg-indigo-500 text-black shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>تدريب IGL</span>
                  </button>
                  <button
                    onClick={() => setIndividualSubTab("qual_igl")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      individualSubTab === "qual_igl"
                        ? "bg-rose-500 text-black shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Trophy className="w-4 h-4" />
                    <span>تأهيل IGL</span>
                  </button>
                </div>
              </div>

              {/* DYNAMIC VIEW BASED ON INDIVIDUAL SUBTAB */}
              <div className="max-w-5xl mx-auto pointer-events-auto">
                <AnimatePresence mode="wait">
                  {individualSubTab === "esport_player" && (
                    /* Esport Player Division - Empty state */
                    <motion.div
                      key="esport_player"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-sky-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-sky-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-sky-500/5 border border-sky-500/20 text-sky-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(14,165,233,0.1)]">
                        <Target className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">قسم تدريب اللاعبين الآيسبورت</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. يجري العمل على إعداد المناهج التدريبية الفردية وخطط الدقة والتصويب المخصصة لساحة الآيسبورت الاحترافية.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: PENDING DEPLOYMENT</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  {individualSubTab === "qual_player" && (
                    /* Esport Qualification Division - Empty state */
                    <motion.div
                      key="qual_player"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-emerald-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                        <Rocket className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">قسم تأهيل اللاعبين للآيسبورت</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. يجري تجهيز نظام التأهيل التكتيكي ومسارات التقدم التنافسي لتمكين اللاعبين من الانتقال لساحة الاحتراف قريباً.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: PRE-STAGE PREP</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  {individualSubTab === "personal" && (
                    /* Personal 1v1 Training Division - Empty state */
                    <motion.div
                      key="personal"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-amber-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                        <Crown className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">قسم التدريب الشخصي</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. سيكون متاحاً قريباً لحجز جلسات الكوتشينج المباشرة وتعديل حساسية اللعب تحت التوجيه الفردي الحصري مع كوتش حمزاوي.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: UNDER CONSTRUCTION</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  {individualSubTab === "train_igl" && (
                    /* IGL Training Division - Empty state */
                    <motion.div
                      key="train_igl"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-indigo-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">برنامج تدريب IGL</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. يجري العمل على تطوير الحزم التدريبية المخصصة للقادة (IGLs) لتمكينهم من قيادة الفرق بكفاءة واتخاذ القرارات السريعة.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: IN PLANNING</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  {individualSubTab === "qual_igl" && (
                    /* IGL Qualification Division - Empty state */
                    <motion.div
                      key="qual_igl"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-rose-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-rose-500/5 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(244,63,94,0.1)]">
                        <Trophy className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">برنامج تأهيل IGL</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. نعد بيئة متطورة وخطة تأهيلية شاملة للقادة تضمن نقل خبرات المنافسة العليا والتحليل التكتيكي للزون والمواقع التنافسية.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: IN PLANNING</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {activeTab === "squad" && (
            /* SQUAD / TEAM TRAINING TAB */
            <motion.div
              key="squad"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-16"
            >
              {/* SUB TABS FOR SQUAD CATEGORIES */}
              <div className="flex flex-col items-center justify-center space-y-4">
                <span className="text-xs text-zinc-500 font-extrabold tracking-widest uppercase">
                  توجيه تكتيكي للفرق والتحركات
                </span>
                <div className="flex flex-wrap md:flex-nowrap justify-center gap-2 bg-black border border-white/5 p-1 rounded-2xl">
                  <button
                    onClick={() => setSquadSubTab("esport")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      squadSubTab === "esport"
                        ? "bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Trophy className="w-4 h-4" />
                    <span>قسم الفرق الاحترافية (eSport)</span>
                  </button>
                  <button
                    onClick={() => setSquadSubTab("esport_qualify")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      squadSubTab === "esport_qualify"
                        ? "bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Rocket className="w-4 h-4" />
                    <span>تأهيل الفرق الآيسبورت</span>
                  </button>
                  <button
                    onClick={() => setSquadSubTab("mixed")}
                    className={`px-6 py-3 rounded-xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                      squadSubTab === "mixed"
                        ? "bg-purple-500 text-black shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span>قسم تدريب فرق Mixed</span>
                  </button>
                </div>
              </div>

              {/* DYNAMIC VIEW BASED ON SQUAD SUBTAB */}
              <div className="max-w-4xl mx-auto pointer-events-auto">
                <AnimatePresence mode="wait">
                  {squadSubTab === "esport" && (
                    /* eSport Division - Empty state */
                    <motion.div
                      key="esport"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-emerald-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden w-full"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                        <Trophy className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">قسم الفرق الاحترافية (eSport)</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. يجري العمل على تطوير الحزم التدريبية رفيعة المستوى والأكواد الخاصة بإعدا وتحضير سكوادات الآيسبورت الاحترافية للمنافسات الكبرى.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: IN PLANNING</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  {squadSubTab === "esport_qualify" && (
                    /* eSport Qualify Division - Empty state */
                    <motion.div
                      key="esport_qualify"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-amber-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden w-full"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                        <Rocket className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">قسم تأهيل الفرق الآيسبورت</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. يجري إعداد نظام تأهيل ومنظومة متقدمة لتحضير الفرق ومساعدتها في اجتياز اختبارات الاتحادات والبطولات التنافسية الرسمية بأعلى معدلات الكفاءة.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: UNDER CONSTRUCTION</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  {squadSubTab === "mixed" && (
                    /* Mixed Division - Empty state */
                    <motion.div
                      key="mixed"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-purple-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden w-full"
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />
                      <div className="w-16 h-16 rounded-2xl bg-purple-500/5 border border-purple-500/20 text-purple-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                        <LayoutGrid className="w-8 h-8" />
                      </div>
                      <h4 className="text-2xl font-black text-white italic mb-2">قسم تدريب فرق Mixed</h4>
                      <p className="text-zinc-400 text-sm font-semibold max-w-md mx-auto mb-8">
                        هذا القسم فارغ حالياً. نجهز حالياً مسارات تكتيكية تناسب الفرق المختلطة وهواة اللعب التنافسي المنسجم لبناء تفاهم وسرعة استجابة استثنائية.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">
                        <span>STATUS: UNDER CONSTRUCTION</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {activeTab === "addons" && (
            /* Buy Add-ons Division - Aesthetic Empty State */
            <motion.div
              key="buy_addons_main"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="space-y-12 max-w-5xl mx-auto"
            >
              <div className="text-center max-w-2xl mx-auto space-y-4">
                <span className="text-xs text-violet-400 font-extrabold tracking-widest uppercase bg-violet-500/10 border border-violet-500/20 px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>إضافات التطوير الفردي التنافسي</span>
                </span>
                <h4 className="text-4xl font-black text-white italic">
                  قسم <span className="text-violet-400">شراء الإضافات</span>
                </h4>
                <p className="text-zinc-400 text-sm font-semibold leading-relaxed">
                  لا توجد إضافات متاحة حالياً. يرجى مراجعة الموقع لاحقاً للاطلاع على الترقيات الجديدة.
                </p>
              </div>

              <div className="flex flex-col items-center justify-center py-20 px-6 bg-zinc-950/45 backdrop-blur-2xl border border-white/5 rounded-3xl max-w-xl mx-auto">
                <ShoppingBag className="w-12 h-12 text-zinc-600 mb-4" />
                <p className="text-zinc-400 text-sm font-bold text-center">لا يوجد أي شيء متاح في هذا القسم حالياً</p>
              </div>
            </motion.div>
          )}

          {activeTab === "rules" && (
            /* Training Rules & Regulations Division */
            <motion.div
              key="training_rules_main"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12 max-w-6xl mx-auto"
            >
              {/* Rules Header */}
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs text-primary font-extrabold tracking-widest uppercase bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full inline-flex items-center gap-2 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
                  <Scale className="w-4 h-4 text-primary" />
                  <span>ميثاق وضوابط أكاديمية حمزاوي</span>
                </span>
                
                <h3 className="text-4xl md:text-5xl font-black text-white italic tracking-tight">
                  قوانين وضوابط <span className="text-primary italic">التدريـب</span>
                </h3>
                
                <p className="text-zinc-400 text-sm md:text-base font-medium leading-relaxed max-w-2xl mx-auto">
                  لضمان أعلى معايير الاحترافية وتحقيق أقصى استفادة فنية وتكتيكية لجميع اللاعبين والفرق، يُرجى الالتزام الصارم بالضوابط والقواعد التالية طوال فترة التدريب.
                </p>

                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900 border border-white/5 text-[11px] text-zinc-400 font-mono">
                  <span>HY ACADEMY CODE OF CONDUCT</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="text-primary font-bold">STATUS: ENFORCED</span>
                </div>
              </div>

              {/* Rules Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trainingRules.map((rule, idx) => {
                  const RuleIcon = rule.icon;
                  return (
                    <motion.div
                      key={rule.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.08, duration: 0.3 }}
                      className={`bg-zinc-950/60 backdrop-blur-xl border ${rule.borderColor} rounded-3xl p-6 md:p-7 relative overflow-hidden flex flex-col justify-between transition-all duration-300 ${rule.glowColor} group`}
                    >
                      {/* Top Watermark Number */}
                      <span className="absolute -top-3 -left-2 text-7xl font-black text-white/[0.03] select-none pointer-events-none group-hover:text-white/[0.06] transition-colors">
                        {rule.number}
                      </span>

                      <div>
                        {/* Header with Icon & Tag */}
                        <div className="flex items-center justify-between mb-5">
                          <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${rule.iconBg} shadow-inner`}>
                            <RuleIcon className="w-6 h-6" />
                          </div>
                          <span className={`text-[10px] font-black tracking-wider px-3 py-1 rounded-full border ${rule.badgeBg}`}>
                            {rule.tag}
                          </span>
                        </div>

                        {/* Title & Summary */}
                        <h4 className="text-lg font-black text-white italic mb-2 group-hover:text-primary transition-colors">
                          {rule.title}
                        </h4>
                        <p className="text-zinc-400 text-xs font-semibold leading-relaxed mb-6">
                          {rule.summary}
                        </p>

                        {/* Specific Rules Bullet Points */}
                        <div className="space-y-2.5 pt-4 border-t border-white/5">
                          {rule.rules.map((item, itemIdx) => (
                            <div key={itemIdx} className="flex items-start gap-2 text-xs text-zinc-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                              <span className="leading-snug">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Footer Accent */}
                      <div className="mt-6 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                        <span>RULE #{rule.number}</span>
                        <span className="text-primary/70 font-bold">HY OFFICIAL</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Code of Conduct & Disciplinary System Notice */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-zinc-950 via-zinc-900/90 to-zinc-950 border border-primary/20 rounded-3xl p-8 md:p-10 relative overflow-hidden shadow-[0_0_40px_rgba(34,197,94,0.06)]"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-3xl pointer-events-none rounded-full" />
                
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative z-10">
                  <div className="space-y-3 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-black">
                      <ShieldAlert className="w-4 h-4" />
                      <span>نظام الإجراءات والإنذارات</span>
                    </div>

                    <h4 className="text-2xl font-black text-white italic">
                      الالتزام هو المعيار الأول لصناعة البطل
                    </h4>

                    <p className="text-zinc-400 text-xs md:text-sm font-medium leading-relaxed">
                      في حال تكرار مخالفة القوانين يتم التدرج في الإجراءات كالتالي: (١) إنذار شفهي وتنبيه، (٢) تعليق مؤقت للجلسات، (٣) الاستبعاد النهائي من الأكاديمية دون استرداد الرسوم في حالات السلوك المسيء أو تسريب الاستراتيجيات.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
                    <a
                      href={`https://wa.me/201022186245?text=${encodeURIComponent("مرحباً كوتش حمزاوي، لدي استفسار بخصوص قوانين التدريب")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-primary text-black font-black text-xs md:text-sm hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(34,197,94,0.25)]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>استفسار حول القوانين</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        toast({
                          title: "تم استعراض القوانين بنجاح",
                          description: "شكراً لالتزامك بميثاق وضوابط أكاديمية حمزاوي.",
                        });
                      }}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-zinc-900 border border-white/10 text-white font-bold text-xs md:text-sm hover:bg-zinc-800 transition-colors"
                    >
                      <Check className="w-4 h-4 text-primary" />
                      <span>موافق على الالتزام</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* BOTTOM TEAM CONSULTANT ACTION */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-32 text-center relative"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[300px] bg-primary/5 blur-[100px] -z-10" />
          
          <div className="inline-block p-[1px] rounded-[40px] bg-gradient-to-br from-primary/30 via-white/5 to-transparent">
            <div className="bg-zinc-900/60 backdrop-blur-2xl px-12 md:px-24 py-16 md:py-20 rounded-[40px] border border-white/5">
              <Zap className="w-12 h-12 text-primary mx-auto mb-8 animate-bounce" />
              <h2 className="text-4xl md:text-5xl font-black mb-6 italic leading-tight">
                هل تحتاج إلى تحليل أداء <span className="text-primary italic">خاص ومفصل؟</span>
              </h2>
              <p className="text-lg text-gray-400 mb-12 max-w-xl mx-auto font-medium">
                فريق أكاديمية حمزاوي متاح لتصميم وإدارة مسارات تدريب حصرية لسكوادات التحدي الاحترافية والفرق المدمجة.
              </p>
              
              <a 
                href="https://wa.me/201022186245" 
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-4 bg-white text-black px-12 py-6 rounded-3xl font-black text-lg hover:bg-primary transition-all hover:scale-105 active:scale-95 shadow-2xl"
              >
                تحدث مع كوتش حمزاوي الآن
                <MessageCircle className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              </a>

              <div className="mt-12 flex items-center justify-center gap-8 text-[10px] font-black text-gray-600 tracking-[0.3em] uppercase">
                <span>سرعة الرد: فوري</span>
                <div className="w-1 h-1 rounded-full bg-white/10" />
                <span>جلسات لايف: متوفرة</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
