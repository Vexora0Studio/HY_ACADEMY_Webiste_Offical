import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Code, Palette, Video, Zap, MessageSquare, CheckCircle2, LogIn, Edit3, Trophy, Target, BrainCircuit, ShieldCheck, Activity, UserPlus, Loader2, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiChatWidget } from "@/components/AiChatWidget";
import { useAuth } from "@/hooks/use-auth";
import { ADMIN_EMAILS } from "@shared/schema";
import { Tilt3DCard } from "@/components/Tilt3DCard";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  const { user, userProfile, createInstantAccount, isCreatingAccount } = useAuth();
  const isAdmin = !!(user?.email && ADMIN_EMAILS.includes(user.email));
  const displayName =
    userProfile?.displayName ||
    user?.displayName ||
    (user?.email ? user.email.split("@")[0] : "");

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        <div className="absolute inset-0 bg-gradient-mesh z-0 pointer-events-none opacity-75" />
        
        {/* Dynamic Grid Overlay */}
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          {isAdmin && (
            <Button 
              variant="secondary" 
              className="mb-8 bg-black/80 text-white border border-white/20 hover:bg-zinc-900 hy-btn-3d"
              size="sm"
            >
              <Edit3 className="w-4 h-4 ml-2" />
              تعديل الصفحة الرئيسية
            </Button>
          )}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="inline-block mb-6 px-4 py-1.5 rounded-full border border-primary/25 bg-primary/10 text-primary font-medium text-sm shadow-[0_0_24px_rgba(34,197,94,0.18)]"
          >
            🎮 مستقبل الرياضات الإلكترونية
          </motion.div>
          
          <motion.h1 
            className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-8 tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            style={{ textWrap: "balance" }}
          >
            بوابة الإحتراف <span className="text-gradient">HY ACADEMY</span>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            انضم إلى <span className="text-white font-bold">النخبة</span> واستخدم أقوى أدوات الذكاء الاصطناعي والمونتاج لرفع مستواك التقني والمهاري في عالم الرياضات الإلكترونية.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <Link href="/services">
              <Button size="lg" className="h-14 px-8 text-lg rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/40 hy-btn-3d">
                اكتشف خدمات ESPORTS
              </Button>
            </Link>
            {!user && (
              <>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => createInstantAccount()}
                  disabled={isCreatingAccount}
                  className="h-14 px-8 text-lg rounded-full border border-primary/50 bg-primary/15 text-primary hover:bg-primary/25 font-bold hy-btn-3d"
                >
                  {isCreatingAccount ? (
                    <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                  ) : (
                    <UserPlus className="ml-2 h-5 w-5" />
                  )}
                  إنشاء حساب جديد
                </Button>
                <Link href="/auth">
                  <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-white/20 bg-black/40 hover:bg-white/10 font-bold hy-btn-3d">
                    <LogIn className="ml-2 h-5 w-5" />
                    تسجيل دخول
                  </Button>
                </Link>
              </>
            )}
          </motion.div>

          {/* Interactive Member Quick-Hub when Authenticated */}
          {user && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-14 max-w-5xl mx-auto text-right"
            >
              <Tilt3DCard maxTilt={3.5} className="rounded-3xl hy-glass-3d p-6 sm:p-8 border border-primary/25">
                <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-primary mb-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span>لوحة العضو التفاعلية</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white">
                      أهلاً بك، <span className="text-primary">{displayName}</span>
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">
                      اختر مسارك السريع للوصول إلى التدريب أو التحليل أو المساعد الذكي.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full lg:w-auto">
                    {[
                      { href: "/profile", label: "الملف الشخصي", icon: UserIcon },
                      { href: "/pricing", label: "التدريب", icon: Trophy },
                      { href: "/analysis", label: "التحليل", icon: Activity },
                      { href: "/ai-assistant", label: "الذكاء الاصطناعي", icon: BrainCircuit },
                      { href: "/consultations", label: "الاستشارات", icon: Target },
                    ].map((item) => (
                      <Link key={item.href} href={item.href}>
                        <div className="group flex flex-col items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-black/50 border border-white/10 hover:border-primary/50 hover:bg-primary/10 transition-all duration-200 cursor-pointer hy-btn-3d">
                          <item.icon className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                          <span className="text-xs font-bold text-white whitespace-nowrap">{item.label}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          )}

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto py-8"
          >
            {[
              { label: "طالب متخرج", value: "1,500+", icon: Trophy },
              { label: "بطولة منظمة", value: "85+", icon: Zap },
              { label: "فيديو مونتاج", value: "2.3k", icon: Video },
              { label: "نسبة رضا", value: "99%", icon: CheckCircle2 }
            ].map((stat, i) => (
              <Tilt3DCard key={i} maxTilt={8} className="rounded-2xl hy-glass-3d p-5 text-center group">
                <div className="relative z-10 flex flex-col items-center">
                  <stat.icon className="w-6 h-6 text-primary/60 group-hover:text-primary transition-colors mb-2" />
                  <div className="text-3xl md:text-4xl font-black italic tracking-tighter mb-1 text-white group-hover:scale-110 transition-transform tabular-nums">{stat.value}</div>
                  <div className="text-[11px] font-bold tracking-wide text-zinc-400">{stat.label}</div>
                </div>
              </Tilt3DCard>
            ))}
          </motion.div>

          {/* Featured Image Restoration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="mt-12 relative max-w-5xl mx-auto px-4"
          >
            <Tilt3DCard maxTilt={3.5} className="rounded-[2.5rem]">
              <div className="relative group overflow-hidden rounded-[2.5rem] border border-white/10 shadow-[0_0_50px_rgba(34,197,94,0.15)] hover:shadow-[0_0_80px_rgba(34,197,94,0.3)] transition-all duration-700">
                  <div className="absolute inset-0 bg-scanlines z-10 pointer-events-none opacity-20" />
                  <img 
                    src="https://cdn.discordapp.com/attachments/1422490960167702553/1494973768865546290/IMG_20251101_041022_375.webp?ex=69e48e51&is=69e33cd1&hm=318b6ac86946ffea267d7c524807ffa8ac6ee089dbeefce5e126c5f1ec5ab178&" 
                    alt="HY ACADEMY PREVIEW"
                    className="w-full h-auto object-cover transform scale-100 group-hover:scale-105 transition-transform duration-1000"
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute bottom-10 inset-x-0 flex flex-col items-center">
                     <motion.div
                       animate={{ y: [0, -10, 0] }}
                       transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                       className="px-6 py-2 bg-primary/20 backdrop-blur-md border border-primary/30 rounded-full text-primary font-black italic text-sm tracking-widest uppercase shadow-glow"
                     >
                       بروتوكول النظام: نشط
                     </motion.div>
                  </div>
               </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </section>
      
      {/* Services Preview */}
      {user ? (
        <section className="py-32 bg-card/85 relative">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-20"
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={fadeIn}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-6">خدماتنا</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                نقدم خدمات متكاملة للاعبين والفرق المحترفة.
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
              variants={stagger}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
            >
              {[
                { title: "مونتاج الألعاب", icon: Video, desc: "تحرير احترافي لمقاطع الألعاب والبطولات والبث المباشر.", color: "text-blue-400" },
                { title: "تطوير البطولات", icon: Code, desc: "منصات وأدوات متقدمة لتنظيم وإدارة البطولات الإلكترونية.", color: "text-green-400" },
                { title: "هويات الفرق", icon: Palette, desc: "تصميم شعارات واجهات احترافية لفرق وأندية ESPORTS.", color: "text-purple-400" }
              ].map((service, i) => (
                <motion.div key={i} variants={fadeIn}>
                  <Tilt3DCard className="group h-full p-8 rounded-3xl bg-background/90 border border-white/10 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/15 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none">
                      <service.icon className="w-32 h-32" />
                    </div>
                    <div className={`relative z-10 w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 ${service.color} group-hover:scale-110 transition-transform duration-500`}>
                      <service.icon className="w-7 h-7" />
                    </div>
                    <h3 className="relative z-10 text-2xl font-bold mb-4">{service.title}</h3>
                    <p className="relative z-10 text-muted-foreground mb-8 leading-relaxed">
                      {service.desc}
                    </p>
                    <Link href="/services">
                      <div className="relative z-10 inline-flex items-center text-sm font-bold uppercase tracking-wider text-primary hover:text-primary/80 cursor-pointer">
                        اكتشف المزيد <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  </Tilt3DCard>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      ) : (
        <section className="py-32 bg-card/85 relative overflow-hidden">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-2xl mx-auto"
            >
              <Tilt3DCard maxTilt={5} className="p-12 rounded-[2rem] bg-black/60 border border-white/10 backdrop-blur-xl">
                <LogIn className="w-16 h-16 text-primary mx-auto mb-6 opacity-70 relative z-10" />
                <h2 className="text-3xl font-bold mb-4 relative z-10">استكشف خدماتنا الاحترافية</h2>
                <p className="text-muted-foreground mb-8 relative z-10">
                  يجب عليك تسجيل الدخول أو إنشاء حساب للوصول إلى قائمة الخدمات والأسعار والمميزات الحصرية.
                </p>
                <Link href="/auth">
                  <Button size="lg" className="rounded-full px-10 bg-primary hover:bg-primary/90 font-bold hy-btn-3d relative z-10">
                    سجل دخولك الآن
                  </Button>
                </Link>
              </Tilt3DCard>
            </motion.div>
          </div>
        </section>
      )}

      {/* AI Feature Teaser */}
      {user && (
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -skew-y-3 transform origin-top-left scale-110 pointer-events-none" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <motion.div 
                className="lg:w-1/2"
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
                  <Zap className="w-4 h-4" />
                  <span>مساعد ذكي مدرب على ESPORTS</span>
                </div>
                <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                  استشر مساعدنا الذكي <br/> في أي وقت
                </h2>
                <p className="text-xl text-muted-foreground mb-8">
                  احصل على نصائح فورية وحلول احترافية وتوجيهات إستراتيجية من ذكاء اصطناعي متخصص في عالم الرياضات الإلكترونية.
                </p>
                <Link href="/ai-assistant">
                  <Button size="lg" className="h-14 px-8 rounded-full bg-accent hover:bg-accent/90 text-white font-bold shadow-xl shadow-accent/25 hy-btn-3d">
                    جرب المساعد الذكي <MessageSquare className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </motion.div>

              <motion.div 
                className="lg:w-1/2 w-full"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <AiChatWidget />
              </motion.div>
            </div>
          </div>
        </section>
      )}

      <section className="py-24 bg-gradient-to-b from-transparent to-primary/5">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <Tilt3DCard maxTilt={4} className="bg-card/90 border border-white/10 rounded-[2rem] p-12 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/20 blur-[100px] rounded-full pointer-events-none" />
              
              <h2 className="text-3xl md:text-5xl font-bold mb-6 relative z-10">لديك فكرة مميزة؟</h2>
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto relative z-10">
                شارك اقتراحك لتحسين المنصة واحصل على <span className="text-primary font-bold">جلسة مجانية</span> مع <span className="text-white font-black italic">كوتش حمزاوي</span> لتطوير مهاراتك!
              </p>
              <Link href="/suggestions">
                <Button size="lg" className="h-14 px-10 rounded-full bg-primary text-black hover:bg-primary/90 font-bold text-lg shadow-xl shadow-primary/20 relative z-10 border-none hy-btn-3d">
                  أرسل اقتراحك الآن <Trophy className="ml-2 w-5 h-5 text-black" />
                </Button>
              </Link>
            </Tilt3DCard>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
