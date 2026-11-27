import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "wouter";
import { 
  Video, 
  Code, 
  Check, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  Trophy, 
  Globe, 
  Framer,
  Smartphone,
  Layers,
  Cpu,
  Sparkles,
  Compass
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useRef } from "react";
import { Tilt3DCard } from "@/components/Tilt3DCard";

const services = [
  {
    id: "montage",
    title: "مونتاج إحترافي سينمائي",
    icon: Video,
    desc: "نحوّل لقطات لعبك وأسلوبك الفريد إلى تجربة سينمائية مذهلة تسلب الأنفاس وتليق بالمنصات العالمية الكبرى.",
    features: [
      "تصدير فائق الدقة 4K سينمائي", 
      "تزامن صوتي موسيقي دقيق (Beat Sync)", 
      "معالجة وتصحيح الألوان بأعلى المعايير الهوليوودية", 
      "مؤثرات بصرية سينمائية متقدمة 3D & VFX",
      "تصميم صوتي ثلاثي الأبعاد وعميق (3D Sound Design)"
    ],
    stats: "إنجاز زمني قياسي | +150 عميل سعيد",
    gradient: "from-primary/20 via-primary/5 to-transparent",
    accent: "text-primary",
    badge: "Elite Studio",
    whatsapp: "https://wa.me/966594060370",
    btnColor: "bg-primary text-black hover:bg-primary/90 shadow-[0_10px_30px_rgba(34,197,94,0.2)]"
  },
  {
    id: "dev",
    title: "تطوير الويب والبرمجيات",
    icon: Code,
    desc: "بناء منصات ومواقع ويب متطورة فائقة السرعة والاستجابة، تضمن لك حضوراً تقنياً متكاملاً واحترافياً بالساحة الرقمية.",
    features: [
      "تصاميم مستقبلية متجاوبة (Futuristic UI/UX)", 
      "سرعة استجابة مذهلة وأداء محرك فائق", 
      "أنظمة حماية متقدمة وتأمين قواعد البيانات", 
      "لوحة تحكم ذكية وشاملة لإدارة المحتوى",
      "تهيئة متكاملة لمحركات البحث وسرعة أرشفة (SEO)"
    ],
    stats: "سرعة تحميل 0.2 ثانية | حماية مشددة",
    gradient: "from-cyan-500/20 via-cyan-500/5 to-transparent",
    accent: "text-cyan-400",
    badge: "Core Tech",
    whatsapp: "https://wa.me/201012966658",
    btnColor: "bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_10px_30px_rgba(6,182,212,0.2)]"
  },
  {
    id: "pubg_training",
    title: "تدريب ببجي موبايل احترافي",
    icon: Trophy,
    desc: "المنهجية التدريبية المتكاملة تحت إشراف كوتش حمزاوي لبناء عقلية الكلان واللاعب الفردي الاحترافي من الصفر وحتى خط المنافسات والاتحادات الدولية.",
    features: [
      "تحسين استقرار الإيم (Recoil Control) والرد السريع", 
      "إتقان قراءة اللوبي وتدوير الزون والمواقع الحيوية (Zone Rotations)", 
      "تأهيل القادة وموزعي الأدوار (IGL & Support Mastery)", 
      "تحليل ومحاكاة المعارك والاشتباكات المعقدة 1v1",
      "جلسات تكتيكية دورية وتحليلات بالفيديو والمحاكي الرقمي"
    ],
    stats: "تحسن ملحوظ بالأداء 200% | تكتيكات عليا",
    gradient: "from-amber-500/20 via-amber-500/5 to-transparent",
    accent: "text-amber-500",
    badge: "HY ACADEMY",
    whatsapp: "https://wa.me/201022186245?text=%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20%D8%A8%D8%A7%D9%82%D8%A7%D8%AA%20%D8%AA%D8%AF%D8%B1%D9%8A%D8%A8%20%D8%A8%D8%A8%D8%AC%D9%8I%20%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8I%D8%A9",
    btnColor: "bg-amber-500 text-black hover:bg-amber-400 shadow-[0_10px_30px_rgba(245,158,11,0.2)]"
  }
];

export default function Services() {
  const { user } = useAuth();
  const isAdmin = user?.email === "Fares.admin@gmail.com" || user?.email === "hamzawy.owner@gmail.com";
  
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"]
  });

  return (
    <div ref={targetRef} className="pt-32 pb-24 min-h-screen bg-black/35 text-white relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full animate-pulse" />
         <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full animate-pulse delay-1000" />
         <div className="absolute inset-0 bg-scanlines opacity-[0.02]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-24 relative">
          {isAdmin && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute -top-12 left-1/2 -translate-x-1/2">
               <span className="bg-primary/20 text-primary border border-primary/30 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em]">
                  Services Admin Management
               </span>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
               <ShieldCheck size={14} className="text-primary" />
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">Elite Standards Only</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase mb-6 leading-none">
               خدمات <span className="text-primary drop-shadow-[0_0_20px_rgba(34,197,94,0.4)]">استثنائية</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto font-medium leading-relaxed">
              نحن لا نقدم مجرد خدمات تقليدية، نحن نصنع <span className="text-white font-bold">بصمة البطل</span> المعززة بأعلى المعايير والحلول الرقمية وتعديل المخرجات بمستويات تنافسية فائقة.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              className="group relative h-full"
            >
              <Tilt3DCard className="h-full rounded-[40px]" maxTilt={7}>
                {/* Card Decoration */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-[40px] opacity-0 group-hover:opacity-100 transition duration-500 blur-sm" />
                
                <div className="relative bg-zinc-900/65 backdrop-blur-2xl border border-white/5 group-hover:border-primary/30 rounded-[40px] p-10 h-full flex flex-col overflow-hidden transition-all duration-500">
                  {/* Visual Accent */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${service.gradient} blur-3xl opacity-20 group-hover:opacity-40 transition-opacity`} />
                  
                  <div className="flex justify-between items-start mb-10">
                     <div className={`w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center ${service.accent} group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                       <service.icon size={32} />
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 bg-black/40 border border-white/5 px-4 py-1.5 rounded-full">
                       {service.badge}
                     </span>
                  </div>
                  
                  <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-4">{service.title}</h3>
                  
                  {/* Statistics Badge */}
                  {service.stats && (
                    <div className="mb-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-[11px] font-bold text-zinc-300 w-fit">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{service.stats}</span>
                    </div>
                  )}

                  <p className="text-gray-400 text-lg leading-relaxed mb-8 group-hover:text-gray-300 transition-colors">
                    {service.desc}
                  </p>

                  <div className="space-y-4 mb-10 flex-1">
                    {service.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm font-bold text-gray-400 group-hover:text-gray-300 transition-colors">
                        <div className="p-1 rounded-md bg-white/5 text-primary">
                          <Check size={12} strokeWidth={4} />
                        </div>
                        {feature}
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto">
                    {service.whatsapp ? (
                      <a href={service.whatsapp} target="_blank" rel="noopener noreferrer" className="block w-full">
                        <Button className={`hy-btn-3d w-full h-16 rounded-2xl font-black text-lg hover:brightness-110 transition-all group-hover:scale-[1.02] active:scale-[0.98] gap-2 ${service.btnColor}`}>
                          طلب الخدمة الآن <Zap size={18} />
                        </Button>
                      </a>
                    ) : (
                      <Link href="/pricing">
                        <Button className="hy-btn-3d w-full h-16 rounded-2xl bg-white/5 border border-white/10 text-white font-black hover:bg-white/10 transition-all italic">
                          عرض برامج التدريب
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>

        {/* Advanced workflow section - Interactive process simulation */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="my-24 border border-white/5 bg-zinc-950/60 backdrop-blur-3xl rounded-[40px] p-8 md:p-14 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent pointer-events-none" />
          
          <div className="text-right mb-12">
            <span className="text-xs text-primary font-black uppercase tracking-[0.2em] bg-primary/10 px-3 py-1.5 rounded-full inline-block">
              سر نجاح مخرجاتنا [OUR ENGINE]
            </span>
            <h3 className="text-3xl md:text-4xl font-black italic tracking-tighter text-white mt-4">
              منظومة العمل المتطورة وسير الإنجاز
            </h3>
            <p className="text-sm text-zinc-400 mt-2 max-w-xl">
              نصنع النجاح ونحقق المراتب الأولى عبر 4 خطوات تكتيكية مدروسة تضمن خروج مشروعك أو أدائك الرياضي بأثمن مظهر هندسي وأقوى ثبات تنافسي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "التخطيط والتحليل التكتيكي",
                desc: "دراسة طلبك بدقة متناهية، وبناء تصور أولي مخصص ومحاكاة لمخرجات العمل أو مسارات اللعب.",
                color: "text-primary border-primary/30 bg-primary/5",
                icon: Compass
              },
              {
                step: "02",
                title: "التجذير والتطوير الاحترافي",
                desc: "دمج التقنيات وحلول المونتاج والهندسة الحديثة لتحقيق التفوق المطلق في المخرجات الرقمية.",
                color: "text-cyan-400 border-cyan-500/30 bg-cyan-500/5",
                icon: Cpu
              },
              {
                step: "03",
                title: "التجربة والتطبيق المباشر",
                desc: "معاينة نتائج الخدمات التكتيكية ومناقشة تفاصيل التعديل معك مباشرة في غرف Discord.",
                color: "text-amber-500 border-amber-500/30 bg-amber-500/5",
                icon: Layers
              },
              {
                step: "04",
                title: "التسليم الذهبي والدعم",
                desc: "تسليم العمل بجودة دقيقة وتوفير إرشادات مستمرة ودعم كامل من الأكاديمية للحفاظ على قوتك.",
                color: "text-purple-400 border-purple-500/30 bg-purple-500/5",
                icon: Sparkles
              }
            ].map((p, idx) => {
              const Icon = p.icon;
              return (
                <div 
                  key={idx}
                  className="bg-black/60 border border-white/5 rounded-3xl p-8 hover:border-white/10 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className={`text-xs font-mono font-black ${p.color} px-3 py-1 rounded-full border`}>
                        {p.step}
                      </span>
                      <Icon className="w-5 h-5 text-zinc-600 group-hover:text-white transition-colors" />
                    </div>
                    <h4 className="text-xl font-black text-white italic mb-3">{p.title}</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed font-semibold">{p.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Tactical Footer Badge */}
        <motion.div 
           initial={{ opacity: 0 }} 
           whileInView={{ opacity: 1 }}
           className="flex flex-col md:flex-row items-center justify-center gap-12 py-12 border-t border-white/5"
         >
           <div className="flex items-center gap-6 opacity-40 hover:opacity-100 transition-opacity">
              <Globe size={40} className="text-gray-500" />
              <div>
                 <div className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Global Delivery</div>
                 <div className="text-sm font-bold">خدمة مقدمة لجميع العالم</div>
              </div>
           </div>
           <div className="h-8 w-[1px] bg-white/10 hidden md:block" />
           <div className="flex items-center gap-6 opacity-40 hover:opacity-100 transition-opacity">
              <Framer size={40} className="text-gray-500" />
              <div>
                 <div className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Elite Quality</div>
                 <div className="text-sm font-bold">بدقة فنية عالية</div>
              </div>
           </div>
           <div className="h-8 w-[1px] bg-white/10 hidden md:block" />
           <div className="flex items-center gap-6 opacity-40 hover:opacity-100 transition-opacity">
              <Smartphone size={40} className="text-gray-500" />
              <div>
                 <div className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Full Support</div>
                 <div className="text-sm font-bold">دعم وتواصل مستمر</div>
              </div>
           </div>
        </motion.div>
      </div>
    </div>
  );
}

