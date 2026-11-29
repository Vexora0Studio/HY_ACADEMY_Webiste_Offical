import React, { useState, useRef, useEffect, useMemo, forwardRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Video, Scissors, Wand2, Sparkles, MessageCircle, Edit3, Play, Pause, Volume2, VolumeX, Maximize2, Monitor, Zap, Layers, Film, Aperture, CheckCircle2, Filter, ArrowUpDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { ADMIN_EMAILS } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import tplImg1 from "@assets/5_1768835713662.png";
import tplImg2 from "@assets/6_1768835713703.png";
import tplImg3 from "@assets/8_1768835713720.png";
import tplImg4 from "@assets/9_1768835713734.png";

// Video Project Card Component with custom controls
const VideoProjectCard = forwardRef<HTMLDivElement, { template: any, index: number }>(({ template, index }, ref) => {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [videoFailed, setVideoFailed] = useState(!template.videoUrl);

  const togglePlay = () => {
    if (videoFailed || !template.videoUrl) {
      setIsPlaying((prev) => !prev);
      if (!isPlaying) {
        toast({
          title: template.title,
          description: "اضغط على «طلب هذا القالب» لمعاينة نماذج 4K كاملة والتنفيذ المباشر.",
        });
      }
      return;
    }
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgress = () => {
    if (videoRef.current && videoRef.current.duration) {
      const p = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(isNaN(p) ? 0 : p);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current && videoRef.current.duration) {
      const seekValue = parseFloat(e.target.value);
      const seekTime = (seekValue / 100) * videoRef.current.duration;
      videoRef.current.currentTime = seekTime;
      setProgress(seekValue);
    }
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (videoRef.current) {
      videoRef.current.volume = v;
      setIsMuted(v === 0);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const newMuted = !isMuted;
      setIsMuted(newMuted);
      videoRef.current.muted = newMuted;
      if (!newMuted && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="group relative"
      onMouseEnter={() => {
        if (videoRef.current && !isPlaying) {
          videoRef.current.play().catch(e => console.log("Hover play blocked"));
        }
      }}
      onMouseLeave={() => {
        if (videoRef.current && !isPlaying) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0; // Reset to show poster
        }
      }}
    >
      <div className="relative aspect-[9/16] rounded-[2.5rem] overflow-hidden border border-white/10 group-hover:border-primary/40 transition-all duration-500 shadow-2xl bg-zinc-900">
        {!videoFailed && template.videoUrl ? (
          <video 
            ref={videoRef}
            src={template.videoUrl}
            poster={template.image}
            className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-700"
            onTimeUpdate={handleProgress}
            onError={() => setVideoFailed(true)}
            playsInline
            loop
            muted={isMuted}
            preload="metadata"
          />
        ) : (
          <img
            src={template.image}
            alt={template.title}
            className={`w-full h-full object-cover transform transition-transform duration-700 ${isPlaying ? "scale-110" : "scale-100 group-hover:scale-105"}`}
            loading="lazy"
            decoding="async"
          />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

        {/* Play Overlay Button */}
        {!isPlaying && (
          <button 
            type="button"
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center z-10 group/play"
          >
            <div className="w-20 h-20 rounded-full bg-primary/20 backdrop-blur-md border border-primary/30 flex items-center justify-center group-hover/play:scale-110 group-hover/play:bg-primary/40 transition-all">
              <Play className="w-8 h-8 text-primary fill-current translate-x-1" />
            </div>
          </button>
        )}
        
        {/* Interactive Controls Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end translate-y-6 group-hover:translate-y-0 transition-transform duration-500">
          {/* Custom Controls Bar */}
          <div className="bg-black/60 backdrop-blur-md rounded-2xl p-4 mb-4 border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity delay-100">
            {/* Seek Bar */}
            <input 
              type="range"
              min="0"
              max="100"
              value={isNaN(progress) ? 0 : progress}
              onChange={handleSeek}
              className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-primary mb-4"
            />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button type="button" onClick={togglePlay} className="text-white hover:text-primary transition-colors">
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                
                <div className="flex items-center gap-2 group/vol">
                  <button type="button" onClick={toggleMute} className="text-white hover:text-primary transition-colors">
                    {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                  <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolume}
                    className="w-0 group-hover/vol:w-16 h-1 bg-white/20 rounded-full appearance-none transition-all accent-primary"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                 <span className="text-[10px] font-mono text-gray-400">4K_HDR</span>
                 <Maximize2 size={14} className="text-gray-400 hover:text-white cursor-pointer" />
              </div>
            </div>
          </div>

          <div className="mb-4">
            <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
              {template.category}
            </span>
          </div>

          <h5 className="text-2xl font-black italic uppercase tracking-tighter mb-4">{template.title}</h5>
          
          <ul className="space-y-1 mb-6">
            {template.features.map((f: string, j: number) => (
              <li key={j} className="flex items-center gap-2 text-[10px] text-gray-400">
                <div className="w-1 h-1 bg-primary rounded-full" />
                {f}
              </li>
            ))}
          </ul>

          <Button asChild className="w-full h-12 rounded-xl bg-primary text-black hover:scale-[1.02] transition-all font-black italic uppercase text-xs shadow-[0_5px_15px_rgba(34,197,94,0.3)]">
            <a
              href={`https://wa.me/966594060370?text=${encodeURIComponent(`مرحباً، أرغب بطلب قالب المونتاج: ${template.title} (${template.category})`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              طلب هذا القالب
            </a>
          </Button>
        </div>
      </div>
    </motion.div>
  );
});

VideoProjectCard.displayName = "VideoProjectCard";

const features = [
  {
    title: "تحرير سينمائي",
    desc: "نحول لقطاتك إلى قصة ملحمية باستخدام أحدث تقنيات المونتاج العالمي.",
    icon: Scissors,
    color: "from-green-500/20 to-emerald-500/20",
    iconColor: "text-green-400",
    tag: "Pro Editing"
  },
  {
    title: "تلوين احترافي (Color Grading)",
    desc: "إعطاء الفيديو طابعاً سينمائياً فريداً يشبه أفلام هوليوود لتبرز مهاراتك بشكل مذهل.",
    icon: Wand2,
    color: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-400",
    tag: "Hollywood Style"
  },
  {
    title: "مؤثرات بصرية (VFX)",
    desc: "إضافة لمسات سحرية، انتقالات متطورة، ومؤثرات صوتية ثلاثية الأبعاد تزيد من حماس المشاهد.",
    icon: Sparkles,
    color: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-400",
    tag: "Cyber Effects"
  }
];

const videoTemplates = [
  {
    id: "T-01",
    title: "Tactical Frag",
    category: "Aggressive",
    dateAdded: "2024-03-20",
    image: tplImg1,
    features: ["Sync With Kill", "Fast Cuts", "Heavy Bass"]
  },
  {
    id: "T-02",
    title: "Cinematic Story",
    category: "Slow-Mo",
    dateAdded: "2024-03-15",
    image: tplImg2,
    features: ["4K Render", "Color Grading", "Orchestral Music"]
  },
  {
    id: "T-03",
    title: "TikTok Viral",
    category: "Vertical",
    dateAdded: "2024-03-25",
    image: tplImg3,
    features: ["Auto Captions", "Trending Effects", "9:16 Ratio"]
  },
  {
    id: "T-04",
    title: "Squad Sync",
    category: "Teamwork",
    dateAdded: "2024-03-10",
    image: tplImg4,
    features: ["Split Screen", "Voice Coms", "Multi-Angle"]
  }
];

const processSteps = [
  { id: "01", title: "استلام الخام", desc: "ترسل لنا لقطاتك عبر روابط سحابية." },
  { id: "02", title: "التحليل والاختيار", desc: "نختار أفضل اللحظات ونبني هيكل القصة." },
  { id: "03", title: "المونتاج والإخراج", desc: "إضافة الموسيقى، التلوين، والمؤثرات البصرية." },
  { id: "04", title: "التسليم النهائي", desc: "تستلم الفيديو بأعلى جودة (4K) جاهز للنشر." }
];

const packages = [
  {
    name: "Standard",
    price: "49",
    features: ["لقطة واحدة (1 min)", "تعديل أساسي", "تلوين بسيط", "جودة 1080p"],
    recommended: false
  },
  {
    name: "Professional",
    price: "99",
    features: ["3 لقطات (3 mins)", "تعديل سينمائي", "VFX متطور", "جودة 4K", "موسيقى مرخصة"],
    recommended: true
  },
  {
    name: "Ultimate",
    price: "199",
    features: ["فيديو طويل (10 mins)", "إخراج كامل", "تعديل صوتي محيطي", "دعم أولوية", "تعديلات غير محدودة"],
    recommended: false
  }
];

const reviews = [
  {
    name: "سعود بن فهد",
    rank: "Conqueror Player",
    text: "المونتاج عندهم عالمي، حول لقطاتي العادية إلى شي فخم جداً.",
    rating: 5
  },
  {
    name: "Matrix Pro",
    rank: "Streamer",
    text: "سرعة في التسليم وجودة الوان ما شفتها عند أحد غيرهم. احترافية بمعنى الكلمة.",
    rating: 5
  },
  {
    name: "LION PUBG",
    rank: "Tournament Winner",
    text: "الأفيكتات والتزامن مع الموسيقى شي من كوكب ثاني. استمروا!",
    rating: 5
  }
];

export default function Montage() {
  const { user } = useAuth();
  const isAdmin = user?.email === "Fares.admin@gmail.com" || user?.email === "hamzawy.owner@gmail.com";
  
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortBy, setSortBy] = useState("title");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = ["All", ...Array.from(new Set(videoTemplates.map(t => t.category)))];

  const filteredAndSortedTemplates = useMemo(() => {
    let result = [...videoTemplates];

    // Filter by Category
    if (filterCategory !== "All") {
      result = result.filter(t => t.category === filterCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      result = result.filter(t => 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      } else if (sortBy === "date") {
        return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
      }
      return 0;
    });

    return result;
  }, [filterCategory, sortBy, searchQuery]);

  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  return (
    <div ref={containerRef} className="bg-black text-white selection:bg-primary/30 min-h-screen">
      {/* Cinematic Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Visuals */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,197,94,0.15),transparent_70%)]" />
          <div className="absolute inset-0 bg-scanlines opacity-[0.03]" />
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black to-transparent" />
          
          {/* Animated Film Strips */}
          <div className="absolute top-1/2 left-0 w-full opacity-10 flex gap-4 -translate-y-1/2 -rotate-12 select-none pointer-events-none">
             {[...Array(20)].map((_, i) => (
                <div key={i} className="w-64 h-36 bg-white/10 border border-white/20 rounded-xl flex-shrink-0 flex items-center justify-center">
                   <Film size={40} className="text-white/20" />
                </div>
             ))}
          </div>
        </div>

        <motion.div 
          style={{ opacity, scale }}
          className="container mx-auto px-4 relative z-10 text-center"
        >
          {isAdmin && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
               <span className="bg-primary/20 text-primary border border-primary/30 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
                  وضع أدمن الاستوديو
               </span>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-8 backdrop-blur-md">
               <Aperture size={16} className="text-primary animate-spin-slow" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">استوديو HY للمونتاج</span>
            </div>
            
            <h1 className="text-6xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] mb-8">
               نصنع <span className="text-primary drop-shadow-[0_0_30px_rgba(34,197,94,0.4)]">الأسطورة</span><br />
               من لقطاتك
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto font-medium mb-12 leading-relaxed">
              لسنا مجرد محررين، نحن <span className="text-white">مخرجون تكتيكيون</span> نحول لعبك في ببجي إلى تجربة سينمائية لا تُنسى.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
               <Button asChild className="h-16 px-10 rounded-2xl bg-primary text-black font-black text-lg hover:scale-105 transition-all shadow-[0_10px_40px_rgba(34,197,94,0.3)] gap-3">
                  <a
                    href={`https://wa.me/966594060370?text=${encodeURIComponent("مرحباً، أود بدء مشروع مونتاج احترافي عبر استوديو HY")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ابدأ مشروعك الاحترافي <Video size={20} />
                  </a>
               </Button>
               <Button
                  type="button"
                  variant="ghost"
                  onClick={() => document.getElementById("montage-templates")?.scrollIntoView({ behavior: "smooth" })}
                  className="h-16 px-10 rounded-2xl border border-white/10 text-white font-bold text-lg hover:bg-white/5 gap-3"
               >
                  مشاهدة نماذج العمل <Play size={20} className="fill-current" />
               </Button>
            </div>
          </motion.div>

          {/* Mouse Scroll Indicator */}
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          >
             <div className="w-1 h-12 bg-gradient-to-b from-primary to-transparent" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-600">Scroll</span>
          </motion.div>
        </motion.div>
      </section>

      {/* Services Grid - Bento Style */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
           <div className="max-w-xl">
              <h2 className="text-xs font-black text-primary uppercase tracking-[0.5em] mb-4">الخدمات الأساسية</h2>
              <h3 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase">لمسات <span className="text-white/20">Studio</span> الاحترافية</h3>
           </div>
           <p className="text-gray-500 font-medium max-w-md text-right md:text-left">
              نستخدم حزمة برامج Adobe & DaVinci Resolve لتقديم مخرجات تليق بأكبر صناع المحتوى في العالم.
           </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative h-full flex flex-col"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[32px]`} />
              <div className="relative bg-zinc-900/40 backdrop-blur-xl border border-white/5 group-hover:border-primary/30 p-10 rounded-[32px] flex-1 flex flex-col transition-all duration-300">
                <div className="flex justify-between items-start mb-10">
                   <div className={`p-4 rounded-2xl bg-white/5 border border-white/5 ${feature.iconColor} group-hover:scale-110 transition-transform duration-500`}>
                      <feature.icon size={32} />
                   </div>
                   <span className="text-[10px] font-black uppercase tracking-widest text-gray-600 border border-white/5 px-3 py-1 rounded-full">{feature.tag}</span>
                </div>
                <h4 className="text-2xl font-black italic mb-4 uppercase">{feature.title}</h4>
                <p className="text-gray-400 text-lg leading-relaxed font-normal">
                  {feature.desc}
                </p>
                
                <div className="mt-auto pt-8 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                   <span className="text-xs font-bold text-gray-200 uppercase">اكتشف المزيد</span>
                   <Zap size={12} className="text-primary" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Templates Showcase */}
      <section id="montage-templates" className="py-24 container mx-auto px-4 relative">
         <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full -z-10" />
         
         <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8 text-center md:text-right">
            <div className="md:order-2">
               <h3 className="text-sm font-black text-primary uppercase tracking-[0.4em] mb-4">Editing Presets</h3>
               <h4 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase">قوالب <span className="text-white/20">مونتاج</span> جاهزة</h4>
            </div>
            <p className="text-gray-500 font-medium max-w-md md:order-1">
               اختر النمط الذي يناسب شخصيتك، وسنقوم بتطبيقه على لقطاتك باحترافية كاملة.
            </p>
         </div>

         {/* Filter and Sort Controls */}
         <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-[2rem]">
            <div className="flex flex-wrap items-center gap-4">
               <div className="flex items-center gap-2 bg-black/40 px-4 py-2 rounded-xl border border-white/5">
                  <Filter size={16} className="text-primary" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">تصفية:</span>
               </div>
               <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                     <button
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterCategory === cat ? 'bg-primary text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                     >
                        {cat}
                     </button>
                  ))}
               </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
               <div className="relative w-full sm:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input 
                     type="text"
                     placeholder="ابحث في القوالب..."
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-xs font-medium focus:ring-1 focus:ring-primary outline-none transition-all"
                  />
               </div>

               <div className="flex items-center gap-3 bg-black/40 px-4 py-3 rounded-xl border border-white/5 w-full sm:w-auto">
                  <ArrowUpDown size={16} className="text-primary" />
                  <select 
                     value={sortBy}
                     onChange={(e) => setSortBy(e.target.value)}
                     className="bg-transparent text-[10px] font-black uppercase tracking-widest text-gray-300 outline-none cursor-pointer"
                  >
                     <option value="title">ترتيب حسب العنوان</option>
                     <option value="date">ترتيب حسب الأحدث</option>
                  </select>
               </div>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <AnimatePresence mode="popLayout">
               {filteredAndSortedTemplates.map((template, i) => (
                  <VideoProjectCard key={template.id} template={template} index={i} />
               ))}
            </AnimatePresence>
            {filteredAndSortedTemplates.length === 0 && (
               <div className="col-span-full py-20 text-center">
                  <Film size={48} className="text-gray-700 mx-auto mb-4 opacity-20" />
                  <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">لم يتم العثور على قوالب تطابق بحثك</p>
               </div>
            )}
         </div>
      </section>

      {/* Production Process */}
      <section className="py-24 bg-white/[0.02] border-y border-white/5">
         <div className="container mx-auto px-4">
            <div className="text-center mb-16">
               <h3 className="text-sm font-black text-gray-500 uppercase tracking-[0.4em] mb-4">آلية العمل</h3>
               <h4 className="text-4xl font-black italic tracking-tighter uppercase italic">كيف نعمل على <span className="text-primary">مشروعك</span></h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
               {processSteps.map((step, i) => (
                  <div key={i} className="relative group">
                     {i < 3 && (
                        <div className="hidden lg:block absolute top-10 -right-4 w-8 h-[2px] bg-white/10 z-0" />
                     )}
                     <div className="relative bg-black/40 border border-white/5 p-8 rounded-[32px] hover:border-primary/20 transition-colors">
                        <span className="text-5xl font-black text-white/5 absolute top-4 right-4 group-hover:text-primary/10 transition-colors uppercase leading-none">{step.id}</span>
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-primary mb-6">
                           <CheckCircle2 size={24} />
                        </div>
                        <h5 className="text-xl font-bold mb-3">{step.title}</h5>
                        <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* Pricing Packages */}
      <section className="py-24 container mx-auto px-4">
         <div className="text-center mb-20">
            <h3 className="text-sm font-black text-primary uppercase tracking-[0.4em] mb-4">الاستثمار</h3>
            <h4 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase">باقات <span className="text-white/20">المونتاج</span></h4>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg, i) => (
               <motion.div
                 key={pkg.name}
                 initial={{ opacity: 0, y: 30 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: i * 0.1 }}
                 className={`relative p-10 rounded-[3rem] border border-white/5 backdrop-blur-xl transition-all duration-500 overflow-hidden group ${pkg.recommended ? 'bg-primary/5 border-primary/20 scale-105 z-10' : 'bg-zinc-900/40 hover:bg-zinc-900/60'}`}
               >
                  {pkg.recommended && (
                     <div className="absolute top-6 right-6 bg-primary text-black text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                        الأكثر طلباً
                     </div>
                  )}
                  
                  <h5 className="text-2xl font-black italic uppercase italic mb-2 tracking-tighter">{pkg.name}</h5>
                  <div className="flex items-baseline gap-2 mb-8">
                     <span className="text-5xl font-black italic tracking-tighter text-white">${pkg.price}</span>
                     <span className="text-gray-500 font-bold uppercase tracking-widest text-xs">/ project</span>
                  </div>
                  
                  <div className="space-y-4 mb-10">
                     {pkg.features.map((feature, j) => (
                        <div key={j} className="flex items-center gap-3">
                           <div className={`w-1.5 h-1.5 rounded-full ${pkg.recommended ? 'bg-primary' : 'bg-gray-600'}`} />
                           <span className="text-gray-300 font-medium">{feature}</span>
                        </div>
                     ))}
                  </div>
                  
                  <Button asChild className={`w-full h-14 rounded-2xl font-black italic uppercase tracking-widest transition-all ${pkg.recommended ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'}`}>
                     <a
                       href={`https://wa.me/966594060370?text=${encodeURIComponent(`مرحباً، أود حجز باقة المونتاج: ${pkg.name} ($${pkg.price})`)}`}
                       target="_blank"
                       rel="noopener noreferrer"
                     >
                       اختيار الباقة
                     </a>
                  </Button>
               </motion.div>
            ))}
         </div>
      </section>

      {/* Reviews Section */}
      <section className="py-24 container mx-auto px-4">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {reviews.map((review, i) => (
               <motion.div
                 key={i}
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: i * 0.1 }}
                 className="relative group"
               >
                  <div className="absolute -inset-2 bg-gradient-to-r from-primary/10 to-transparent blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative p-8 rounded-3xl bg-white/5 border border-white/5 group-hover:border-primary/20 transition-all">
                     <div className="flex gap-1 mb-6">
                        {[...Array(5)].map((_, j) => (
                           <Sparkles key={j} size={14} className="text-primary fill-current" />
                        ))}
                     </div>
                     <p className="text-lg text-gray-300 italic mb-8 leading-relaxed">"{review.text}"</p>
                     <div>
                        <h6 className="text-white font-black uppercase tracking-tight">{review.name}</h6>
                        <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{review.rank}</span>
                     </div>
                  </div>
               </motion.div>
            ))}
         </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative rounded-[48px] overflow-hidden border border-white/10 bg-zinc-900/40 backdrop-blur-3xl p-12 md:p-24 text-center group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-50 group-hover:opacity-70 transition-opacity" />
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
             <Monitor size={400} />
          </div>

          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 mb-8 bg-black/50 border border-white/10 px-6 py-2 rounded-full">
               <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
               <span className="text-xs font-black uppercase tracking-widest">المختبر مفتوح حالياً</span>
            </div>
            
            <h2 className="text-4xl md:text-7xl font-black mb-8 italic tracking-tighter uppercase leading-[0.9]">
               هل أنت جاهز لتكون <br /> <span className="text-primary italic">المصنف الأول؟</span>
            </h2>
            
            <p className="text-xl text-gray-400 mb-12 font-medium">
               انضم لأكثر من 100 محترف حصلوا على فيديوهات مونتاج عالمية عبر استوديو <span className="text-white">HY</span>.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
               <a 
                 href="https://wa.me/966594060370" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#20ba5a] text-black px-12 py-6 rounded-2xl font-black text-xl transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-green-500/20"
               >
                 <MessageCircle className="w-7 h-7" />
                 احجز موعدك الآن
               </a>
               
               <div className="text-left">
                  <div className="flex -space-x-3 mb-2">
                     {[1,2,3,4].map(i => (
                        <div key={i} className="w-10 h-10 rounded-full border-2 border-zinc-900 bg-zinc-800 flex items-center justify-center overflow-hidden">
                           <img src={`${import.meta.env.BASE_URL}images/hy-logo.jpg`} alt="Client" className="w-full h-full object-cover opacity-80" loading="lazy" decoding="async" />
                        </div>
                     ))}
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">موثوق به من أكثر من 100 لاعب محترف</p>
               </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Bottom Visual - Editor Timeline Motif */}
      <div className="h-4 bg-black border-t border-white/5 flex">
         {[...Array(60)].map((_, i) => (
            <div key={i} className={`flex-1 border-r border-white/5 ${i % 5 === 0 ? 'h-full bg-primary/10' : 'h-1/2 mt-auto bg-white/5'}`} />
         ))}
      </div>
    </div>
  );
}
