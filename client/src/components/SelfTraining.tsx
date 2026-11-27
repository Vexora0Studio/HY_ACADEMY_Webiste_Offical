import React, { useState, useRef, useEffect } from "react";
import { 
  Tv, 
  Youtube, 
  Link, 
  Edit3, 
  Trash2, 
  Undo2, 
  Play, 
  Pause, 
  Save, 
  FileText, 
  Sparkles, 
  Video, 
  HelpCircle, 
  Check, 
  Plus, 
  Map, 
  Layers, 
  PenTool, 
  Eye, 
  Square, 
  Circle, 
  TrendingUp,
  Download,
  Flame,
  Facebook,
  Instagram,
  Gamepad2,
  Users,
  LayoutGrid,
  Target
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

interface GroupVideo {
  id: number;
  title: string;
  platform: string;
  url: string;
  displayedUrl: string;
}

interface SavedPlan {
  id: string;
  title: string;
  platform: string;
  url: string;
  notes: string[];
  canvasImage?: string;
  groupCanvasImage?: string;
  createdAt: string;
  subTab?: "individual" | "group";
  groupVideos?: GroupVideo[];
}

// Preset Map tactical templates
const MAP_TEMPLATES = [
  {
    id: "erangel",
    name: "خريطة إرانغل التكتيكية (Erangel)",
    url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=720",
    description: "خريطة السهول والغابات - مثالية لمحاكاة تدوير الزون والمواجهات بعيدة المدى ومناورات المنازل الشعبية."
  },
  {
    id: "miramar",
    name: "خريطة ميرامار الصحراوية (Miramar)",
    url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=720",
    description: "صحراء التلال والمواجهات المفتوحة - مخصصة لتصميم الخطط الجبلية واستعمال القناصة وسنك الفايت."
  },
  {
    id: "sanhok",
    name: "خريطة سانهوك الاستوائية (Sanhok)",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=720",
    description: "الأدغال الكثيفة والمواجهات القريبة والسريعة - للتدريب على الإنزال السريع والتفادي من الغدرات وبناء رد الفعل."
  }
];

export default function SelfTraining() {
  const { toast } = useToast();
  
  // Outer Tabs: Individual vs Group
  const [subTab, setSubTab] = useState<"individual" | "group">("individual");

  // --- INDIVIDUAL TRAINING STATE ---
  const [platform, setPlatform] = useState<"youtube" | "twitch" | "tiktok" | "kick" | "instagram" | "facebook" | "direct" | "template" >("youtube");
  const [videoUrl, setVideoUrl] = useState<string>("https://www.youtube.com/embed/5T8ZAn1VstY");
  const [displayedUrl, setDisplayedUrl] = useState<string>("https://www.youtube.com/embed/5T8ZAn1VstY");
  const [currentMapTemplate, setCurrentMapTemplate] = useState(MAP_TEMPLATES[0]);

  // --- GROUP SQUAD TRAINING STATE (4 Slots) ---
  const [selectedGroupSlot, setSelectedGroupSlot] = useState<number>(0);
  const [groupVideos, setGroupVideos] = useState<GroupVideo[]>([
    { id: 1, title: "منظور اللاعب 1 (الامامي)", platform: "youtube", url: "https://www.youtube.com/embed/5T8ZAn1VstY", displayedUrl: "https://www.youtube.com/embed/5T8ZAn1VstY" },
    { id: 2, title: "منظور اللاعب 2 (تأمين الظهر)", platform: "youtube", url: "https://www.youtube.com/embed/H2N2W8e0W1k", displayedUrl: "https://www.youtube.com/embed/H2N2W8e0W1k" },
    { id: 3, title: "منظور اللاعب 3 (تغطية القناص)", platform: "youtube", url: "https://www.youtube.com/embed/pCH-8n6mHDo", displayedUrl: "https://www.youtube.com/embed/pCH-8n6mHDo" },
    { id: 4, title: "منظور اللاعب 4 (التدوير السريع)", platform: "youtube", url: "https://www.youtube.com/embed/tZ-C-7p5mO0", displayedUrl: "https://www.youtube.com/embed/tZ-C-7p5mO0" }
  ]);
  
  // Interactivity Mode
  // "view" = interact with media / play video
  // "draw" = sketching and annotating
  const [interactivityMode, setInteractivityMode] = useState<"view" | "draw">("draw");
  const [drawingTool, setDrawingTool] = useState<"free" | "line" | "rect" | "circle" | "arrow">("free");
  const [strokeColor, setStrokeColor] = useState<string>("#ef4444"); // Red: Danger/Enemies by default
  const [strokeWidth, setStrokeWidth] = useState<number>(4);

  // Self coached Notes states
  const [notes, setNotes] = useState<string[]>([
    "تحليل تدوير الزون: تجنب وسط الزون بسبب تكدس السكوادات والخصوم.",
    "التموضع والتغطية: استخدام التلال والمنخفضات الجغرافية لتسهيل الحماية.",
    "مزامنة حركة السكواد: ضرورة تدوير اللاعبين بالتوازي لتغطية مساحة أكبر."
  ]);
  const [newNoteText, setNewNoteText] = useState("");
  const [currentPlanTitle, setCurrentPlanTitle] = useState("خطة التدريب للسكواد والأسبوع التكتيكي - HY ACADEMY");

  // Local storage lists
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>(() => {
    try {
      const saved = localStorage.getItem("hy_self_training_plans");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Dual Canvas setups (Individual & Group)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const groupCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const groupContainerRef = useRef<HTMLDivElement | null>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const startPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Separate Histories and snapshots
  const [canvasHistory, setCanvasHistory] = useState<string[]>([]);
  const [snapshot, setSnapshot] = useState<ImageData | null>(null);

  const [groupCanvasHistory, setGroupCanvasHistory] = useState<string[]>([]);
  const [groupSnapshot, setGroupSnapshot] = useState<ImageData | null>(null);

  // Auto-resize canvas overlay
  useEffect(() => {
    const handleResize = () => {
      // Individual context setup
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        const rect = container.getBoundingClientRect();
        const ctx = canvas.getContext("2d");
        let currentImg: ImageData | null = null;
        if (ctx) {
          try {
            currentImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
          } catch (e) {}
        }
        canvas.width = rect.width;
        canvas.height = rect.height;
        if (ctx) {
          if (currentImg) {
            try { ctx.putImageData(currentImg, 0, 0); } catch (e) {}
          }
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = strokeWidth;
        }
      }

      // Group context setup
      const gCanvas = groupCanvasRef.current;
      const gContainer = groupContainerRef.current;
      if (gCanvas && gContainer) {
        const rect = gContainer.getBoundingClientRect();
        const ctx = gCanvas.getContext("2d");
        let currentImg: ImageData | null = null;
        if (ctx) {
          try {
            currentImg = ctx.getImageData(0, 0, gCanvas.width, gCanvas.height);
          } catch (e) {}
        }
        gCanvas.width = rect.width;
        gCanvas.height = rect.height;
        if (ctx) {
          if (currentImg) {
            try { ctx.putImageData(currentImg, 0, 0); } catch (e) {}
          }
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = strokeWidth;
        }
      }
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) resizeObserver.observe(containerRef.current);
    if (groupContainerRef.current) resizeObserver.observe(groupContainerRef.current);

    return () => resizeObserver.disconnect();
  }, [displayedUrl, currentMapTemplate, platform, subTab, groupVideos]);

  // Handle Video URL change
  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl.trim()) return;

    let processedUrl = videoUrl.trim();
    if (platform === "youtube") {
      if (processedUrl.includes("watch?v=")) {
        const id = processedUrl.split("v=")[1]?.split("&")[0];
        if (id) processedUrl = `https://www.youtube.com/embed/${id}`;
      } else if (processedUrl.includes("youtu.be/")) {
        const id = processedUrl.split("youtu.be/")[1]?.split("?")[0];
        if (id) processedUrl = `https://www.youtube.com/embed/${id}`;
      }
    }
    
    setDisplayedUrl(processedUrl);
    toast({
      title: "تم تحميل الرابط بنجاح",
      description: "المحتوى جاهز الآن للرسم والتحليل التكتيكي الفردي.",
      variant: "default"
    });
  };

  const handleTemplateSelect = (mapTemp: typeof MAP_TEMPLATES[0]) => {
    setCurrentMapTemplate(mapTemp);
    toast({
      title: `تم اختيار ${mapTemp.name}`,
      description: "يمكنك الآن رسم مسارات التدريب وتحديد نقاط المداهمة.",
      variant: "default"
    });
  };

  // Generic Mouse events for drawing
  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDownGeneric = (e: React.MouseEvent<HTMLCanvasElement>, isGroup: boolean) => {
    if (interactivityMode !== "draw") return;
    const canvas = isGroup ? groupCanvasRef.current : canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = getMousePos(e, canvas);
    startPosRef.current = pos;
    setIsDrawing(true);

    const snapshotData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (isGroup) {
      setGroupSnapshot(snapshotData);
    } else {
      setSnapshot(snapshotData);
    }

    ctx.beginPath();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    
    if (drawingTool === "free") {
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
  };

  const drawArrow = (ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number) => {
    const headlen = 15;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);
    
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();
  };

  const handleMouseMoveGeneric = (e: React.MouseEvent<HTMLCanvasElement>, isGroup: boolean) => {
    if (!isDrawing || interactivityMode !== "draw") return;
    const canvas = isGroup ? groupCanvasRef.current : canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = getMousePos(e, canvas);
    const activeSnapshot = isGroup ? groupSnapshot : snapshot;

    if (drawingTool === "free") {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else {
      if (activeSnapshot) {
        ctx.putImageData(activeSnapshot, 0, 0);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;

      if (drawingTool === "line") {
        ctx.beginPath();
        ctx.moveTo(startPosRef.current.x, startPosRef.current.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      } else if (drawingTool === "rect") {
        ctx.beginPath();
        const width = pos.x - startPosRef.current.x;
        const height = pos.y - startPosRef.current.y;
        ctx.strokeRect(startPosRef.current.x, startPosRef.current.y, width, height);
      } else if (drawingTool === "circle") {
        ctx.beginPath();
        const radius = Math.sqrt(
          Math.pow(pos.x - startPosRef.current.x, 2) + Math.pow(pos.y - startPosRef.current.y, 2)
        );
        ctx.arc(startPosRef.current.x, startPosRef.current.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (drawingTool === "arrow") {
        drawArrow(ctx, startPosRef.current.x, startPosRef.current.y, pos.x, pos.y);
      }
    }
  };

  const handleMouseUpGeneric = (isGroup: boolean) => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = isGroup ? groupCanvasRef.current : canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      if (isGroup) {
        setGroupCanvasHistory(prev => [...prev.slice(-19), dataUrl]);
      } else {
        setCanvasHistory(prev => [...prev.slice(-19), dataUrl]);
      }
    }
  };

  const handleUndoGeneric = (isGroup: boolean) => {
    const canvas = isGroup ? groupCanvasRef.current : canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const history = isGroup ? groupCanvasHistory : canvasHistory;
    const setHistory = isGroup ? setGroupCanvasHistory : setCanvasHistory;

    if (history.length <= 1) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHistory([]);
      return;
    }

    const nextHistory = [...history];
    nextHistory.pop();
    setHistory(nextHistory);

    const prevSnapshotUrl = nextHistory[nextHistory.length - 1];
    const img = new window.Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prevSnapshotUrl;
  };

  const handleClearGeneric = (isGroup: boolean) => {
    const canvas = isGroup ? groupCanvasRef.current : canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (isGroup) {
      setGroupCanvasHistory([]);
    } else {
      setCanvasHistory([]);
    }
    toast({
      title: "تم مسح اللوحة",
      description: "لوحة الرسم جاهزة لتخطيطات برسم جديدة.",
      variant: "default"
    });
  };

  // Notes triggers
  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    setNotes(prev => [...prev, newNoteText.trim()]);
    setNewNoteText("");
  };

  const handleRemoveNote = (index: number) => {
    setNotes(prev => prev.filter((_, i) => i !== index));
  };

  // Match and build video stream player (Standard Embed Support)
  const renderGroupVideoPlayer = (vid: GroupVideo) => {
    if (!vid.displayedUrl.trim()) {
      return (
        <div className="flex flex-col items-center justify-center p-6 h-full text-center space-y-2">
          <Video className="w-10 h-10 text-zinc-600 animate-pulse" />
          <span className="text-xs text-zinc-500 font-bold">لا يوجد فيديو محمل</span>
          <span className="text-[10px] bg-white/5 text-zinc-400 px-2 py-0.5 rounded-full">استخدم اللوحة الجانبية لإضافة رابط</span>
        </div>
      );
    }

    let processedUrl = vid.displayedUrl.trim();
    if (vid.platform === "youtube") {
      if (processedUrl.includes("watch?v=")) {
        const id = processedUrl.split("v=")[1]?.split("&")[0];
        if (id) processedUrl = `https://www.youtube.com/embed/${id}`;
      } else if (processedUrl.includes("youtu.be/")) {
        const id = processedUrl.split("youtu.be/")[1]?.split("?")[0];
        if (id) processedUrl = `https://www.youtube.com/embed/${id}`;
      }
      return (
        <iframe
          className="w-full h-full border-0 absolute inset-0"
          src={`${processedUrl}?autoplay=0&mute=1&controls=1&rel=0`}
          title={vid.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    } else if (vid.platform === "direct") {
      return (
        <video
          src={processedUrl}
          controls
          autoPlay={false}
          className="w-full h-full object-contain bg-black"
        />
      );
    } else {
      // embedded twitch, facebook, instagram iframe or standard links fallback
      return (
        <iframe
          className="w-full h-full border-0 absolute inset-0 bg-zinc-950"
          src={processedUrl}
          title={vid.title}
          allowFullScreen
        />
      );
    }
  };

  // Save tactical plan (Both modes accounted for perfectly!)
  const handleSavePlan = () => {
    if (!currentPlanTitle.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى كتابة عنوان للخطة التكتيكية لحفظها.",
        variant: "destructive"
      });
      return;
    }

    const canvas = subTab === "individual" ? canvasRef.current : groupCanvasRef.current;
    const canvasImage = canvas ? canvas.toDataURL() : undefined;

    const newPlan: SavedPlan = {
      id: `plan-${Date.now()}`,
      title: currentPlanTitle,
      platform,
      url: platform === "template" ? currentMapTemplate.url : displayedUrl,
      notes: [...notes],
      canvasImage: subTab === "individual" ? canvasImage : undefined,
      groupCanvasImage: subTab === "group" ? canvasImage : undefined,
      subTab,
      groupVideos: subTab === "group" ? [...groupVideos] : undefined,
      createdAt: new Date().toLocaleDateString("ar-EG", {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    };

    const updated = [newPlan, ...savedPlans];
    setSavedPlans(updated);
    localStorage.setItem("hy_self_training_plans", JSON.stringify(updated));

    toast({
      title: "تم حفظ خطتك التكتيكية بنجاح! 💾",
      description: "تم تصدير ملفك بنجاح للأرشيف والذاكرة المحلية للأكاديمية.",
      variant: "default"
    });
  };

  const handleLoadPlan = (plan: SavedPlan) => {
    setCurrentPlanTitle(plan.title);
    setNotes(plan.notes);
    
    const loadedSubTab = plan.subTab || "individual";
    setSubTab(loadedSubTab);

    if (loadedSubTab === "individual") {
      setPlatform(plan.platform as any);
      if (plan.platform !== "template") {
        setVideoUrl(plan.url);
        setDisplayedUrl(plan.url);
      } else {
        const matched = MAP_TEMPLATES.find(t => t.url === plan.url) || MAP_TEMPLATES[0];
        setCurrentMapTemplate(matched);
      }

      // Apply saved individual canvas drawing
      setTimeout(() => {
        const canvas = canvasRef.current;
        if (canvas && plan.canvasImage) {
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const img = new window.Image();
            img.onload = () => {
              ctx.drawImage(img, 0, 0);
              setCanvasHistory([plan.canvasImage as string]);
            };
            img.src = plan.canvasImage;
          }
        }
      }, 300);
    } else {
      // Group tab
      if (plan.groupVideos) {
        setGroupVideos(plan.groupVideos);
      }

      // Apply saved group canvas drawing
      setTimeout(() => {
        const canvas = groupCanvasRef.current;
        if (canvas && plan.groupCanvasImage) {
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const img = new window.Image();
            img.onload = () => {
              ctx.drawImage(img, 0, 0);
              setGroupCanvasHistory([plan.groupCanvasImage as string]);
            };
            img.src = plan.groupCanvasImage;
          }
        }
      }, 300);
    }

    toast({
      title: `تم استرجاع: ${plan.title}`,
      description: `تمت مزامنة قماشة التحرك (${loadedSubTab === "individual" ? "فردي" : "سكواد"}) بنجاح.`,
      variant: "default"
    });
  };

  const handleDeletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedPlans.filter(p => p.id !== id);
    setSavedPlans(updated);
    localStorage.setItem("hy_self_training_plans", JSON.stringify(updated));
    toast({
      title: "تم حذف الخطة",
      description: "تمت إزالتها بنجاح من جهازك.",
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-900/40 backdrop-blur-3xl border border-white/5 rounded-[4rem] overflow-hidden p-6 md:p-10 space-y-8 text-right" dir="rtl">
      
      {/* Upper Mode Select Switch (Self Individual vs Group Quad Stream) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-950/60 p-4 border border-white/5 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl text-primary">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white italic">منظومة التدريب المتكاملة</h3>
            <p className="text-xs text-zinc-400 font-medium mt-0.5">اختر وضع الفيديو الفردي أو منظور المجموعات والسكوادات التكتيكية.</p>
          </div>
        </div>

        {/* Big Switch Tab Pills */}
        <div className="grid grid-cols-2 gap-2 bg-black border border-white/10 p-1.5 rounded-2xl w-full md:w-auto min-w-[340px]">
          <button
            type="button"
            onClick={() => setSubTab("individual")}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-black italic transition-all ${
              subTab === "individual"
                ? "bg-primary text-black shadow-glow"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>التدريب الذاتي الفردي</span>
          </button>
          
          <button
            type="button"
            onClick={() => setSubTab("group")}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-black italic transition-all ${
              subTab === "group"
                ? "bg-primary text-black shadow-glow"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>التدريب الجماعي (السكواد)</span>
          </button>
        </div>
      </div>

      {/* Header Info Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-8">
        <div>
          <div className="flex items-center gap-2 text-primary font-mono text-xs mb-2 bg-primary/10 px-3 py-1 rounded-full w-fit">
            <Flame className="w-3.5 h-3.5 animate-pulse text-primary" />
            <span>Tactical Whiteboard System & Quad Player Streams</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black italic tracking-tighter text-white">
            {subTab === "individual" ? (
              <>مُحلل وفيديو <span className="text-primary tracking-widest">التدريب الذاتي والإنفرادي</span></>
            ) : (
              <>غرفة تحليل ومحاكاة <span className="text-primary tracking-widest">التدريب الجماعي (سكواد رباعي)</span></>
            )}
          </h2>
          <p className="text-sm text-zinc-400 mt-1 leading-relaxed font-medium">
            {subTab === "individual" 
              ? "قم بتحميل لقطة من أي منصة أو اختر خريطة للرسم، وحدد الثغرات ومسار التحرك لتصحيح الأخطاء الخاصة بك بالملاحظات."
              : "نظام التحليل الرباعي: قم بتحميل 4 تغذيات فيديو متزامنة لكافة أعضاء السكواد، وارسم خطوط الاتجاهات ونقاط الدفاع على شاشة واحدة."
            }
          </p>
        </div>

        {/* Quick Mode Toggle buttons */}
        <div className="flex bg-black/40 border border-white/5 p-1 rounded-2xl">
          <button
            onClick={() => setInteractivityMode("draw")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black italic transition-all ${
              interactivityMode === "draw" 
                ? "bg-primary text-black shadow-glow" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <PenTool className="w-4 h-4" />
            <span>وضع تخطيط الرسم [DRAW]</span>
          </button>
          <button
            onClick={() => setInteractivityMode("view")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black italic transition-all ${
              interactivityMode === "view" 
                ? "bg-white text-black" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>تفاعل مع الفيديو [PLAY]</span>
          </button>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Video Container or 4-Grid Quad Viewer */}
        <div className="lg:col-span-8 flex flex-col space-y-6">
          
          {subTab === "individual" ? (
            /* Platforms Selector and Search Input */
            <div className="bg-zinc-950/60 border border-white/5 rounded-3xl p-6 space-y-6">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-black text-gray-300">اختر المنصة أو مصدر التدريب:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "youtube", name: "YouTube", icon: Youtube, color: "hover:text-red-500 hover:border-red-500" },
                    { id: "kick", name: "Kick (كيك)", icon: Gamepad2, color: "hover:text-emerald-400 hover:border-emerald-400" },
                    { id: "twitch", name: "Twitch", icon: Tv, color: "hover:text-purple-500 hover:border-purple-500" },
                    { id: "facebook", name: "Facebook (فيسبوك)", icon: Facebook, color: "hover:text-blue-600 hover:border-blue-600" },
                    { id: "instagram", name: "Instagram (انستجرام)", icon: Instagram, color: "hover:text-pink-500 hover:border-pink-500" },
                    { id: "tiktok", name: "TikTok", icon: Video, color: "hover:text-teal-400 hover:border-teal-400" },
                    { id: "direct", name: "رابط فيديو مباشر (Direct MP4)", icon: Link, color: "hover:text-blue-500 hover:border-blue-500" },
                    { id: "template", name: "خرائط الأكاديمية (Tactical Maps)", icon: Map, color: "hover:text-primary hover:border-primary" }
                  ].map((plat) => (
                    <button
                      key={plat.id}
                      onClick={() => {
                        setPlatform(plat.id as any);
                        if (plat.id === "template") {
                          setDisplayedUrl("");
                        } else if (plat.id === "youtube" && !videoUrl.includes("youtube") && !videoUrl.includes("embed")) {
                          setVideoUrl("https://www.youtube.com/embed/5T8ZAn1VstY");
                          setDisplayedUrl("https://www.youtube.com/embed/5T8ZAn1VstY");
                        }
                      }}
                      className={`flex items-center gap-2 px-4 py-2 bg-white/5 border text-xs font-bold rounded-xl transition-all ${plat.color} ${
                        platform === plat.id 
                          ? "border-primary text-primary bg-primary/5" 
                          : "border-white/5 text-gray-400 hover:bg-white/10"
                      }`}
                    >
                      <plat.icon className="w-4 h-4" />
                      <span>{plat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {platform !== "template" ? (
                <form onSubmit={handleUrlSubmit} className="flex gap-2">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-zinc-500 text-[10px] hidden sm:inline">
                      URL RESOURCE
                    </span>
                    <input
                      type="text"
                      placeholder="ضع هنا رابط الفيديو على اليوتيوب، تويتش، أو رابط MP4 مباشر..."
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full h-12 rounded-xl bg-black border border-white/10 text-xs px-4 text-left font-medium text-white focus:outline-none focus:border-primary/50"
                      dir="ltr"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="h-12 px-6 rounded-xl bg-primary text-black font-black italic text-xs hover:scale-105 active:scale-95 transition-all"
                  >
                    <Play className="w-4 h-4 mr-1 ml-1" />
                    <span>تطبيق وتحميل [LOAD]</span>
                  </Button>
                </form>
              ) : (
                <div className="space-y-4">
                  <span className="text-xs text-zinc-400 block font-medium">تحديد ساحة القتال والتحليل التدريبي:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {MAP_TEMPLATES.map((mapTemp) => (
                      <button
                        key={mapTemp.id}
                        onClick={() => handleTemplateSelect(mapTemp)}
                        className={`flex flex-col items-start text-right p-3.5 rounded-xl border transition-all ${
                          currentMapTemplate.id === mapTemp.id && platform === "template"
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-white/5 bg-black/40 text-gray-400 hover:border-white/10 hover:text-white"
                        }`}
                      >
                        <h4 className="text-xs font-black m-0 tracking-tight">{mapTemp.name}</h4>
                        <p className="text-[10px] text-zinc-500 font-medium mt-1 leading-normal line-clamp-2">{mapTemp.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Quad Training Settings Panel Indicator */
            <div className="bg-zinc-950/60 border border-white/5 rounded-3xl p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full font-bold">
                  ● QUAD PLAYER SYNCRONIZATION
                </span>
                <h4 className="text-sm font-black text-white mt-1.5">مزامن المجموعات والتكتيك الرباعي</h4>
                <p className="text-xs text-zinc-400 mt-1">اضبط الشاشات من القائمة الجانبية ثم ارسم وتتبع الأماكن وحركة السكواد في الراديو والساحات.</p>
              </div>
              <div className="text-zinc-650 font-mono text-xl font-bold border border-white/5 px-4 py-2 rounded-2xl bg-black">
                4× STREAMS
              </div>
            </div>
          )}

          {/* Interactive Whiteboard Canvas Block */}
          <div className="bg-zinc-950 border border-white/5 rounded-3xl p-6 space-y-4">
            
            {/* Whiteboard Controls Panel */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
              
              {/* Drawing Tools Selector */}
              <div className="flex flex-wrap items-center gap-1.5 bg-black/60 p-1 rounded-xl border border-white/5">
                {[
                  { id: "free", label: "قلم رصاص", icon: Edit3 },
                  { id: "line", label: "خط مستقيم", icon: PenTool },
                  { id: "arrow", label: "سهم اتجاهي", icon: PenTool },
                  { id: "rect", label: "منطقة مستطيلة", icon: Square },
                  { id: "circle", label: "دائرة تكتيكية", icon: Circle }
                ].map((tool) => (
                  <button
                    key={tool.id}
                    disabled={interactivityMode !== "draw"}
                    onClick={() => setDrawingTool(tool.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                      drawingTool === tool.id && interactivityMode === "draw" 
                        ? "bg-primary text-black" 
                        : "text-zinc-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent"
                    }`}
                    title={tool.label}
                  >
                    <tool.icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{tool.label}</span>
                  </button>
                ))}
              </div>

              {/* Tactical Slate Colors */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase">مؤشر اللون:</span>
                <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/5">
                  {[
                    { hex: "#ef4444", label: "عدو / خطر (Red)" },
                    { hex: "#22c55e", label: "تحرك صديق (Green)" },
                    { hex: "#3b82f6", label: "مسار دوران (Blue)" },
                    { hex: "#eab308", label: "نقاط مهمة (Yellow)" }
                  ].map((color) => (
                    <button
                      key={color.hex}
                      disabled={interactivityMode !== "draw"}
                      onClick={() => setStrokeColor(color.hex)}
                      className="w-5 h-5 rounded-full transition-all focus:scale-110 relative"
                      style={{ backgroundColor: color.hex }}
                      title={color.label}
                    >
                      {strokeColor === color.hex && interactivityMode === "draw" && (
                        <div className="absolute inset-0.5 rounded-full border-2 border-black" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons: Undo, Clear */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleUndoGeneric(subTab === "group")}
                  disabled={interactivityMode !== "draw" || (subTab === "individual" ? canvasHistory.length === 0 : groupCanvasHistory.length === 0)}
                  className="p-2 rounded-xl border border-white/5 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-all text-xs"
                  title="تراجع عن آخر خطوة (Undo)"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleClearGeneric(subTab === "group")}
                  disabled={interactivityMode !== "draw"}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border border-red-500/10 bg-red-500/5 text-red-400 hover:bg-red-500/10 disabled:opacity-30 transition-all"
                  title="مسح لوحة الرسم تماماً"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>مسح اللوحة</span>
                </button>
              </div>
            </div>

            {/* Thickness and Warning Panel */}
            <div className="flex items-center justify-between gap-4 text-xs font-mono">
              <div className="flex items-center gap-2 flex-1 max-w-[200px]">
                <span className="text-zinc-500 text-[10px] uppercase">سمك الخط:</span>
                <input
                  type="range"
                  min="2"
                  max="12"
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                  className="w-full accent-primary bg-zinc-800 h-1 rounded-full cursor-pointer"
                  disabled={interactivityMode !== "draw"}
                />
                <span className="text-zinc-300 text-[10px]">{strokeWidth}px</span>
              </div>

              <div className="flex items-center gap-1 text-zinc-500 text-[10px]">
                {interactivityMode === "draw" ? (
                  <span className="animate-pulse bg-red-400/15 text-red-400 font-bold px-3 py-1 rounded-full border border-red-500/10">
                    ✏️ الكانفاس مغلق للتحليل. لتشغيل الفيديوهات أوقف الرسم [PLAY]
                  </span>
                ) : (
                  <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full border border-primary/20">
                    🎮 تفاعل مباشر: تشغيل وإيقاف تشغيل الفيديو مفعل حالياً
                  </span>
                )}
              </div>
            </div>

            {/* Superimposed Canvas Drawing Containers */}
            {subTab === "individual" ? (
              /* INDIVIDUAL WHITEBOARD CONTAINER */
              <div 
                ref={containerRef}
                className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/5 bg-black select-none shadow-[0_20px_40px_rgba(0,0,0,0.8)]"
              >
                {platform !== "template" ? (
                  <div className="w-full h-full absolute inset-0 bg-transparent">
                    {displayedUrl.includes("youtube.com/embed/") ? (
                      <iframe
                        className="w-full h-full border-0 absolute inset-0"
                        src={`${displayedUrl}?autoplay=0&mute=1&controls=1&rel=0`}
                        title="Self Training Tactical Frame"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={displayedUrl}
                        controls
                        autoPlay={false}
                        className="w-full h-full object-contain bg-black"
                      />
                    )}
                  </div>
                ) : (
                  <div 
                    className="w-full h-full absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0)), url('${currentMapTemplate.url}')` }}
                  />
                )}

                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 z-10 block"
                  style={{ 
                    pointerEvents: interactivityMode === "draw" ? "auto" : "none",
                    cursor: interactivityMode === "draw" ? "crosshair" : "default"
                  }}
                  onMouseDown={(e) => handleMouseDownGeneric(e, false)}
                  onMouseMove={(e) => handleMouseMoveGeneric(e, false)}
                  onMouseUp={() => handleMouseUpGeneric(false)}
                  onMouseLeave={() => handleMouseUpGeneric(false)}
                />
              </div>
            ) : (
              /* GROUP SQUAD QUAD-VIEW 2x2 GRID TRAINING CONTAINER WITH UNITED CANVAS OVERLAY */
              <div 
                ref={groupContainerRef}
                className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/5 bg-zinc-950 p-2 select-none shadow-[0_20px_40px_rgba(0,0,0,0.8)] grid grid-cols-2 grid-rows-2 gap-2"
              >
                {groupVideos.map((vid, idx) => (
                  <div key={vid.id} className="relative w-full h-full bg-black rounded-lg border border-white/5 overflow-hidden flex flex-col justify-center">
                    
                    {/* Tiny Player Slot Floating Label */}
                    <div className="absolute top-1.5 right-1.5 bg-black/85 backdrop-blur px-2 py-0.5 rounded-md border border-white/10 z-10 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <span className="text-[9px] text-zinc-300 font-extrabold max-w-[120px] truncate">{vid.title}</span>
                    </div>

                    {/* Rendering Slot Player */}
                    <div className="w-full h-full absolute inset-0">
                      {renderGroupVideoPlayer(vid)}
                    </div>
                  </div>
                ))}

                {/* United whiteboard sketching Canvas overlaid on top of the entire absolute 2x2 Squad block! */}
                <canvas
                  ref={groupCanvasRef}
                  className="absolute inset-0 z-25 block"
                  style={{ 
                    pointerEvents: interactivityMode === "draw" ? "auto" : "none",
                    cursor: interactivityMode === "draw" ? "crosshair" : "default"
                  }}
                  onMouseDown={(e) => handleMouseDownGeneric(e, true)}
                  onMouseMove={(e) => handleMouseMoveGeneric(e, true)}
                  onMouseUp={() => handleMouseUpGeneric(true)}
                  onMouseLeave={() => handleMouseUpGeneric(true)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Sidebar Config & Export Manager */}
        <div className="lg:col-span-4 space-y-6">
          
          {subTab === "group" && (
            /* GROUP SQUAD FEEDS CONFIGURATOR (4 slots management controls) */
            <div className="bg-zinc-950 border border-white/5 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <LayoutGrid className="w-4 h-4 text-emerald-400" /> إعداد شاشات السكواد (4 شاشات):
                </h3>
              </div>
              
              {/* Select active slot to configure */}
              <div className="grid grid-cols-4 gap-1 bg-black/60 p-1 rounded-xl border border-white/5">
                {groupVideos.map((vid, idx) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setSelectedGroupSlot(idx)}
                    className={`py-2 text-[10px] font-black rounded-lg transition-all text-center ${
                      selectedGroupSlot === idx ? "bg-primary text-black" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    شاشة {vid.id}
                  </button>
                ))}
              </div>

              {/* Slot configurator form */}
              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-500 uppercase font-mono">اسم الشاشة / منظور اللاعب:</span>
                  <input
                    type="text"
                    value={groupVideos[selectedGroupSlot].title}
                    onChange={(e) => {
                      const updated = [...groupVideos];
                      updated[selectedGroupSlot].title = e.target.value;
                      setGroupVideos(updated);
                    }}
                    className="w-full h-10 rounded-xl bg-black border border-white/10 text-xs px-3 text-white font-black"
                    placeholder="مثال: منظور هاني (رائد السرب)"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-500 uppercase font-mono">المنصة:</span>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: "youtube", name: "YouTube" },
                      { id: "kick", name: "Kick" },
                      { id: "twitch", name: "Twitch" },
                      { id: "facebook", name: "Facebook" },
                      { id: "instagram", name: "Instagram" },
                      { id: "direct", name: "Direct MP4" }
                    ].map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          const updated = [...groupVideos];
                          updated[selectedGroupSlot].platform = ch.id;
                          setGroupVideos(updated);
                        }}
                        className={`py-1.5 text-[10px] font-bold rounded-lg border transition-colors ${
                          groupVideos[selectedGroupSlot].platform === ch.id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-white/5 bg-white/5 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {ch.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-500 uppercase font-mono">رابط الفيديو المنظوري:</span>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={groupVideos[selectedGroupSlot].url}
                      onChange={(e) => {
                        const updated = [...groupVideos];
                        updated[selectedGroupSlot].url = e.target.value;
                        setGroupVideos(updated);
                      }}
                      className="flex-1 h-10 rounded-xl bg-black border border-white/10 text-xs px-3 text-left font-medium text-white focus:outline-none focus:border-primary/50"
                      dir="ltr"
                      placeholder="ضع رابط الفيديو هنا..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...groupVideos];
                        let processed = updated[selectedGroupSlot].url.trim();
                        if (updated[selectedGroupSlot].platform === "youtube") {
                          if (processed.includes("watch?v=")) {
                            const id = processed.split("v=")[1]?.split("&")[0];
                            if (id) processed = `https://www.youtube.com/embed/${id}`;
                          } else if (processed.includes("youtu.be/")) {
                            const id = processed.split("youtu.be/")[1]?.split("?")[0];
                            if (id) processed = `https://www.youtube.com/embed/${id}`;
                          }
                        }
                        updated[selectedGroupSlot].displayedUrl = processed;
                        setGroupVideos(updated);
                        toast({
                          title: `تم تطبيق اللينك للشاشة ${selectedGroupSlot + 1}`,
                          description: "تمت مواءمة محرك السكواد بنجاح."
                        });
                      }}
                      className="h-10 px-4 rounded-xl bg-primary text-black font-black italic text-xs hover:scale-103 transition-all"
                    >
                      تطبيق
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Export Manager Panel */}
          <div className="bg-zinc-950 border border-white/5 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Save className="w-4 h-4 text-primary" /> مذكرات التصدير والحفظ:
            </h3>

            <div className="space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase font-mono">اسم المخطط التدريبي والتكتيكي:</span>
              <input
                type="text"
                value={currentPlanTitle}
                onChange={(e) => setCurrentPlanTitle(e.target.value)}
                className="w-full h-11 rounded-xl bg-black border border-white/10 text-xs px-3 focus:outline-none focus:border-primary/50 text-white font-black"
                placeholder="مثال: تحليل السكواد في التصفيات الصباحية"
              />
            </div>

            <Button
              onClick={handleSavePlan}
              className="w-full h-11 rounded-xl bg-primary hover:scale-102 active:scale-98 transition-all text-black font-black text-xs gap-1.5 shadow-[0_5px_15px_rgba(33,197,94,0.15)]"
            >
              <Download className="w-4 h-4" />
              <span>تصدير وحفظ الخطة التكتيكية [SAVE]</span>
            </Button>
          </div>

          {/* Squad / Coach Correction Notes Block */}
          <div className="bg-zinc-950 border border-white/5 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-accent" /> ملاحظاتي للتدريب الذاتي والجماعي:
              </h3>
              <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full font-mono">
                {notes.length} ملاحظة
              </span>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed font-semibold">
              اكتب الملاحظات وصحح الأخطاء الخاصة بك ولفريقك بناءً على ما ترسمه بالخطوط على الفيديوهات لتوجيه نقاط الارتداد والتحرك السليم.
            </p>

            {/* Note addition input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="اكتب ملاحظة فنية تكتيكية..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
                className="flex-1 h-10 rounded-xl bg-black border border-white/5 text-xs px-3 focus:outline-none focus:border-primary/50 text-white font-medium"
              />
              <button
                type="button"
                onClick={handleAddNote}
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-white flex items-center justify-center border border-white/5 transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Notes list view */}
            <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
              {notes.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-white/5 rounded-2xl">
                  <span className="text-zinc-650 text-[10px] font-mono block">لا يوجد ملاحظات مدونة حالياً.</span>
                </div>
              ) : (
                notes.map((note, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-start gap-2 p-3 bg-black/40 border border-white/5 rounded-xl group/note"
                  >
                    <span className="text-[10px] bg-primary/10 text-primary w-5 h-5 rounded-full flex items-center justify-center font-bold text-center mt-0.5 min-w-[20px]">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-zinc-300 leading-relaxed font-medium flex-1">
                      {note}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemoveNote(idx)}
                      className="text-zinc-600 hover:text-red-400 transition-colors opacity-0 group-hover/note:opacity-100 p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Saved Plans History Panel */}
          <div className="bg-zinc-950 border border-white/5 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-500" /> خططي المحفوظة بالأكاديمية:
            </h3>

            <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
              {savedPlans.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-white/5 rounded-2xl">
                  <span className="text-zinc-650 text-[10px] font-mono block">لم تقم بحفظ أي مخططات حتى الآن.</span>
                </div>
              ) : (
                savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => handleLoadPlan(plan)}
                    className="group flex flex-col items-start gap-1 p-3 border border-white/5 hover:border-primary/20 bg-black/40 rounded-2xl cursor-pointer transition-all text-right"
                  >
                    <div className="flex items-center justify-between w-full">
                      <h4 className="text-xs font-black text-white group-hover:text-primary transition-colors flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-primary" />
                        <span>{plan.title}</span>
                      </h4>
                      <button
                        type="button"
                        onClick={(e) => handleDeletePlan(plan.id, e)}
                        className="text-zinc-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-0.5 rounded"
                        title="حذف الخطة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between w-full text-[9px] text-zinc-500 font-mono mt-1">
                      <span>النوع: {plan.subTab === "group" ? "سكواد جماعي" : "فردي"}</span>
                      <span>{plan.createdAt}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
