import { motion, AnimatePresence } from "framer-motion";
import { 
  FolderOpen, 
  FileText, 
  Download, 
  Eye, 
  Edit3, 
  MessageCircle, 
  Shield, 
  Zap, 
  Search,
  Filter,
  Lock,
  Unlock,
  ChevronRight,
  Share2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { Input } from "@/components/ui/input";

import { useToast } from "@/hooks/use-toast";
import fileCoverPmnc from "@assets/5_1768835713662.png";
import fileCoverErrors from "@assets/6_1768835713703.png";
import fileCoverQualifiers from "@assets/8_1768835713720.png";
import fileCoverGroups from "@assets/9_1768835713734.png";

const files = [
  {
    id: "pmnc-tips",
    title: "أهم نصائح للـ PMNC",
    description: "الدليل الشامل للتميز الذهني والبدني في بطولة PMNC.",
    author: "Coach HAMZAWY",
    type: "Tactical Guide",
    size: "2.4 MB",
    whatsapp: `https://wa.me/201022186245?text=${encodeURIComponent("أريد الحصول على ملف: أهم نصائح للـ PMNC")}`,
    image: fileCoverPmnc,
    category: "Pro Settings"
  },
  {
    id: "errors-guide",
    title: "أهم الأخطاء التي يقع فيها الجميع",
    description: "دليل عملي لتجاوز العقبات النفسية والجسدية الشائعة.",
    author: "Coach HAMZAWY",
    type: "Psychology",
    size: "1.8 MB",
    whatsapp: `https://wa.me/201022186245?text=${encodeURIComponent("أريد الحصول على ملف: أهم الأخطاء التي يقع فيها الجميع")}`,
    image: fileCoverErrors,
    category: "Game Sense"
  },
  {
    id: "qualifiers-guide",
    title: "مرحلة التصفيات - دليل شامل",
    description: "كل ما تحتاجه لتجاوز مرحلة التصفيات بنجاح واحترافية.",
    author: "Coach HAMZAWY",
    type: "Strategy",
    size: "3.1 MB",
    whatsapp: `https://wa.me/201022186245?text=${encodeURIComponent("أريد الحصول على ملف: مرحلة التصفيات - دليل شامل")}`,
    image: fileCoverQualifiers,
    category: "Tournament"
  },
  {
    id: "group-success",
    title: "دليل نجاحك في المجموعات",
    description: "استراتيجيات بناء الفريق والتخطيط الجماعي للمجموعات.",
    author: "Coach HAMZAWY",
    type: "Leadership",
    size: "2.7 MB",
    whatsapp: `https://wa.me/201022186245?text=${encodeURIComponent("أريد الحصول على ملف: دليل نجاحك في المجموعات")}`,
    image: fileCoverGroups,
    category: "Teamwork"
  }
];

export default function Files() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = user?.email === "Fares.admin@gmail.com" || user?.email === "hamzawy.owner@gmail.com";
  const [searchTerm, setSearchTerm] = useState("");

  const handleShareFile = async (fileTitle: string) => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `HY ACADEMY — ${fileTitle}`,
          text: `اطلع على دليل: ${fileTitle} في الأرشيف التكتيكي لأكاديمية HY`,
          url: shareUrl,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${fileTitle} — ${shareUrl}`);
        toast({
          title: "تم نسخ رابط الملف",
          description: `يمكنك الآن مشاركة "${fileTitle}" بسهولة.`,
        });
      }
    } catch {
      // User dismissed share sheet cleanly
    }
  };

  const filteredFiles = files.filter(f => 
    f.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white relative overflow-hidden">
      {/* Background visual elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute inset-0 bg-scanlines opacity-[0.03] pointer-events-none" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16 relative"
          >
            {isAdmin && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute -top-12 left-1/2 -translate-x-1/2">
                <span className="bg-primary/20 text-primary border border-primary/30 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em]">
                   Archive Administrator
                </span>
              </motion.div>
            )}

            <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-white/5 border border-white/10 mb-8 relative group">
               <div className="absolute inset-0 bg-primary/20 blur-xl group-hover:bg-primary/40 transition-all duration-500 rounded-full" />
               <FolderOpen className="w-10 h-10 text-primary relative z-10" />
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase mb-6 leading-none">
              الأرشيف <span className="text-primary drop-shadow-[0_0_20px_rgba(34,197,94,0.4)]">التكتيكي</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto font-medium mb-12">
               مكتبة حصرية من أدلة التدريب والاستراتيجيات الموجهة للمحترفين من إنتاج <span className="text-white">كوتش حمزاوي</span>.
            </p>

            {/* Search Bar */}
            <div className="max-w-xl mx-auto relative px-4">
               <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
               <Input 
                 placeholder="ابحث في الأرشيف..." 
                 className="h-14 bg-zinc-900/50 border-white/10 pl-14 pr-6 rounded-2xl focus:ring-primary focus:border-primary text-lg"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
               <div className="absolute right-8 top-1/2 -translate-y-1/2 flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
               </div>
            </div>
          </motion.div>

          {/* Files Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence>
              {filteredFiles.map((file, index) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="relative h-full bg-zinc-900/40 backdrop-blur-3xl border border-white/5 hover:border-primary/30 rounded-[40px] overflow-hidden transition-all duration-500">
                    <div className="flex flex-col lg:flex-row h-full">
                      {/* Image Preview */}
                      <div className="relative w-full lg:w-48 h-64 lg:h-auto shrink-0 overflow-hidden">
                        <div className="absolute top-2 left-2 z-20 text-[6px] font-black italic uppercase tracking-[0.2em] text-white/20 pointer-events-none select-none">
                           CLASSIFIED // E-SPORTS INTELLIGENCE
                        </div>
                        <img 
                          src={file.image} 
                          alt={file.title}
                          className="w-full h-full object-cover grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-80 group-hover:scale-110 transition-all duration-700"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-zinc-900 via-transparent to-transparent lg:block hidden" />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent lg:hidden" />
                        
                        {/* Security Scan Line */}
                        <motion.div 
                          initial={{ top: '0%' }}
                          animate={{ top: '100%' }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                          className="absolute left-0 w-full h-[1px] bg-primary/40 z-20 pointer-events-none"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 p-8 flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                           <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 px-3 py-1 rounded-full">
                              {file.category}
                           </span>
                           <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500">
                              <Shield size={10} />
                              VERIFIED ARCHIVE
                           </div>
                        </div>

                        <h3 className="text-2xl font-black italic tracking-tighter uppercase mb-2 group-hover:text-primary transition-colors leading-tight">
                           {file.title}
                        </h3>
                        
                        <p className="text-gray-400 text-sm leading-relaxed mb-6 font-medium line-clamp-2">
                           {file.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-8">
                           <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                              <span className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Type</span>
                              <span className="text-xs font-black italic tracking-tighter">{file.type}</span>
                           </div>
                           <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                              <span className="block text-[10px] text-gray-500 font-bold uppercase mb-1">File Size</span>
                              <span className="text-xs font-black italic tracking-tighter">{file.size}</span>
                           </div>
                        </div>

                        <div className="mt-auto flex items-center gap-3">
                           <Button asChild className="flex-1 h-12 rounded-2xl bg-primary text-black font-black text-sm hover:scale-[1.02] active:scale-[0.98] transition-all gap-2">
                              <a href={file.whatsapp} target="_blank" rel="noopener noreferrer">
                                <MessageCircle size={16} /> طلب الملف فوري
                              </a>
                           </Button>
                           <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => handleShareFile(file.title)}
                              aria-label={`مشاركة ${file.title}`}
                              className="h-12 w-12 rounded-2xl border-white/10 hover:bg-white/5 group-hover:border-primary/30 transition-all"
                           >
                              <Share2 size={16} />
                           </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Empty State */}
          {filteredFiles.length === 0 && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="text-center py-32 bg-zinc-900/40 rounded-[40px] border border-dashed border-white/10"
             >
                <Lock size={64} className="mx-auto text-white/5 mb-4" />
                <p className="text-gray-500 text-lg font-medium">عذراً، لم يتم العثور على ملفات بهذا الاسم في الأرشيف.</p>
             </motion.div>
          )}

          {/* Security Banner */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="mt-24 p-8 bg-primary/5 rounded-[40px] border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-8"
          >
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
                   <Shield className="text-primary w-8 h-8" />
                </div>
                <div className="text-right md:text-right">
                   <h4 className="text-xl font-black italic tracking-tighter uppercase mb-1">تشفير وحماية البيانات</h4>
                   <p className="text-gray-400 text-sm font-medium">جميع الملفات محمية بكلمات مرور وحقوق ملكية فكرية خاصة بأكاديمية HY.</p>
                </div>
             </div>
             <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.4em] text-primary">
                <Zap size={12} className="animate-bounce" />
                Secured Library
             </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
