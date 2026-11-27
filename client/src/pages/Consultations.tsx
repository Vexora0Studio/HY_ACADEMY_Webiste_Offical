import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageSquare, 
  Sparkles, 
  Clock, 
  Lock, 
  Sliders, 
  Zap,
  PhoneCall,
  Users,
  User,
  UserCheck
} from "lucide-react";

export default function Consultations() {
  const [activeTab, setActiveTab] = useState<"teams" | "players" | "admins">("teams");

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white relative overflow-hidden" dir="rtl">
      {/* Tactical Background Visuals */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-scanlines opacity-[0.03]" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-500/10 blur-[130px] rounded-full" />
        <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 blur-[130px] rounded-full" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Top Header Label */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16 relative"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-[11px] font-black uppercase tracking-[0.4em] mb-8 shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            <Sparkles className="w-3.5 h-3.5" />
            نظام الاستشارات الرقمية v1.0
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter italic uppercase leading-tight">
            قسم <span className="text-indigo-400 italic">الاستشارات</span> المباشرة
          </h1>
          
          <div className="flex items-center justify-center gap-6 mb-8">
            <div className="h-[2px] w-16 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.6em] whitespace-nowrap">HY CONSULTING PORTAL</p>
            <div className="h-[2px] w-16 bg-gradient-to-l from-transparent via-indigo-500/50 to-transparent" />
          </div>

          <p className="text-lg text-gray-300 max-w-2xl mx-auto font-medium leading-relaxed opacity-95">
            البيئة المخصصة لتقديم الحلول والخطط الاستشارية المتقدمة لزيادة الفاعلية التكتيكية، تحليل مشاكل الأداء، وبناء خطط الانتشار والسيطرة.
          </p>
        </motion.div>

        {/* Tab Selection Switches */}
        <div className="flex justify-center mb-12">
          <div className="flex flex-wrap md:flex-nowrap justify-center gap-2 bg-zinc-950 border border-white/5 p-1.5 rounded-3xl max-w-3xl w-full">
            <button
              onClick={() => setActiveTab("teams")}
              className={`flex-1 min-w-[150px] px-6 py-3.5 rounded-2xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-2 ${
                activeTab === "teams"
                  ? "bg-indigo-550 text-white bg-indigo-600 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>استشارات الفرق (Teams)</span>
            </button>
            <button
              onClick={() => setActiveTab("players")}
              className={`flex-1 min-w-[150px] px-6 py-3.5 rounded-2xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-2 ${
                activeTab === "players"
                  ? "bg-indigo-550 text-white bg-indigo-600 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <User className="w-4 h-4" />
              <span>استشارات اللاعبين (Players)</span>
            </button>
            <button
              onClick={() => setActiveTab("admins")}
              className={`flex-1 min-w-[150px] px-6 py-3.5 rounded-2xl text-xs font-black italic tracking-wide transition-all flex items-center justify-center gap-2 ${
                activeTab === "admins"
                  ? "bg-indigo-550 text-white bg-indigo-600 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>استشارات الإداريين (Admins)</span>
            </button>
          </div>
        </div>

        {/* Dynamic Empty State Container */}
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === "teams" && (
              <motion.div
                key="teams"
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-indigo-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
                
                {/* Pulsing Core Icon */}
                <div className="w-20 h-20 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(99,102,241,0.15)] animate-pulse">
                  <Users className="w-10 h-10" />
                </div>

                <h3 className="text-3xl font-black text-white italic mb-4">قسم استشارات الفرق فارغ حالياً</h3>
                
                <p className="text-zinc-400 text-sm font-semibold max-w-lg mx-auto mb-10 leading-relaxed">
                  هذا القسم مغلق مؤقتاً للتطوير. نعمل حالياً على صياغة وبناء برامج استشارية عالية الكفاءة تدعم الكلانات والفرق التنافسية لتحليل الكومب الطبي والقتالي وتوزيع الأدوار التكتيكية بشكل احترافي.
                </p>

                {/* Futuristic Badges Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-12">
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Clock className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الجدولة</div>
                    <div className="text-xs text-white font-black">حجز ذكي للفرق</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Sliders className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">التخصيص</div>
                    <div className="text-xs text-white font-black">خطط استراتيجية</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Lock className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الخصوصية</div>
                    <div className="text-xs text-white font-black">سرية تامة للكلان</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <PhoneCall className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الاتصال</div>
                    <div className="text-xs text-white font-black">جلسة Discord مباشرة</div>
                  </div>
                </div>

                {/* Technical Status Bar */}
                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-zinc-900/60 border border-white/5 text-xs text-zinc-500 font-mono">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                  <span>SYSTEM_STATUS: TEAMS_PORTAL_UNDER_CONSTRUCTION</span>
                  <span className="text-indigo-400 font-bold">●</span>
                  <span>ESTIMATED_AVAILABILITY: Q3 2026</span>
                </div>
              </motion.div>
            )}

            {activeTab === "players" && (
              <motion.div
                key="players"
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-indigo-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
                
                {/* Pulsing Core Icon */}
                <div className="w-20 h-20 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(99,102,241,0.15)] animate-pulse">
                  <User className="w-10 h-10" />
                </div>

                <h3 className="text-3xl font-black text-white italic mb-4">قسم استشارات اللاعبين فارغ حالياً</h3>
                
                <p className="text-zinc-400 text-sm font-semibold max-w-lg mx-auto mb-10 leading-relaxed">
                  هذا القسم فارغ تماماً وفي مرحلة التطوير. نعد حالياً برامج استشارية فردية مكثفة لتحليل أخطاء الأداء الفردي والسيطرة على التوتر، بجانب تقديم حلول ضبط حركية وزوايا رؤية مخصصة.
                </p>

                {/* Futuristic Badges Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-12">
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Clock className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الجدولة</div>
                    <div className="text-xs text-white font-black">حجز ذكي 1v1</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Sliders className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">التخصيص</div>
                    <div className="text-xs text-white font-black">خطط تطوير فردية</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Lock className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الخصوصية</div>
                    <div className="text-xs text-white font-black">سرية تامة وموثقة</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <PhoneCall className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الاتصال</div>
                    <div className="text-xs text-white font-black">مكالمة تكتيكية مباشرة</div>
                  </div>
                </div>

                {/* Technical Status Bar */}
                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-zinc-900/60 border border-white/5 text-xs text-zinc-500 font-mono">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                  <span>SYSTEM_STATUS: INDIVIDUAL_PORTAL_UNDER_CONSTRUCTION</span>
                  <span className="text-indigo-400 font-bold">●</span>
                  <span>ESTIMATED_AVAILABILITY: Q3 2026</span>
                </div>
              </motion.div>
            )}

            {activeTab === "admins" && (
              <motion.div
                key="admins"
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-zinc-950/40 backdrop-blur-2xl border border-dashed border-indigo-500/20 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
                
                {/* Pulsing Core Icon */}
                <div className="w-20 h-20 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(99,102,241,0.15)] animate-pulse">
                  <UserCheck className="w-10 h-10" />
                </div>

                <h3 className="text-3xl font-black text-white italic mb-4">قسم استشارات الإداريين فارغ حالياً</h3>
                
                <p className="text-zinc-400 text-sm font-semibold max-w-lg mx-auto mb-10 leading-relaxed">
                  هذا القسم فارغ ومخصص للمستقبل. نهدف لإطلاق منصة نقل مهارات وتدريب إداري استثنائية لصقل وتأهيل الإداريين، لمساعدتهم في فهم أحدث تكتيكات قيادة وإدارة السكوادات والفرق والعمليات التنافسية.
                </p>

                {/* Futuristic Badges Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-12">
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Clock className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الجدولة</div>
                    <div className="text-xs text-white font-black">حجز إداري ذكي</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Sliders className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">التخصيص</div>
                    <div className="text-xs text-white font-black">منظومة الإدارة الذكية</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <Lock className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الخصوصية</div>
                    <div className="text-xs text-white font-black">خصوصية استراتيجيات الإدارة</div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl text-center space-y-2">
                    <PhoneCall className="w-5 h-5 text-indigo-400 mx-auto" />
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">الاتصال</div>
                    <div className="text-xs text-white font-black">نقاش تقييمي متعمّق</div>
                  </div>
                </div>

                {/* Technical Status Bar */}
                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-zinc-900/60 border border-white/5 text-xs text-zinc-500 font-mono">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                  <span>SYSTEM_STATUS: ADMINS_PORTAL_UNDER_CONSTRUCTION</span>
                  <span className="text-indigo-400 font-bold">●</span>
                  <span>ESTIMATED_AVAILABILITY: Q3 2026</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* BOTTOM TEAM CONSULTANT ACTION */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24 text-center relative"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[300px] bg-indigo-500/5 blur-[100px] -z-10" />
          
          <div className="inline-block p-[1px] rounded-[40px] bg-gradient-to-br from-indigo-500/30 via-white/5 to-transparent">
            <div className="bg-zinc-900/60 backdrop-blur-2xl px-12 md:px-24 py-16 rounded-[40px] border border-white/5">
              <Zap className="w-10 h-10 text-indigo-400 mx-auto mb-6 animate-bounce" />
              <h2 className="text-3xl md:text-4xl font-black mb-4 italic leading-tight">
                تبحث عن استشارة <span className="text-indigo-400 italic">مبكرة وسريعة؟</span>
              </h2>
              <p className="text-sm text-gray-400 mb-8 max-w-md mx-auto font-medium">
                بإمكانك دائماً التواصل المباشر مع كوتش حمزاوي لجدولة وبناء خطط تدريب الفرق واللاعبين المحترفين فوراً.
              </p>
              
              <a 
                href="https://wa.me/201022186245" 
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 bg-white text-black px-10 py-5 rounded-3xl font-black text-md hover:bg-indigo-500 hover:text-black transition-all hover:scale-105 active:scale-95 shadow-2xl"
              >
                تواصل مع كوتش حمزاوي عبر واتساب
                <MessageSquare className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

