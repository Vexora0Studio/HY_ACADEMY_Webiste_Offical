import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSuggestionSchema, type InsertSuggestion } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { Send, Lightbulb, Gift, Sparkles, MessageSquare, Trophy, CheckCircle2 } from "lucide-react";

export default function Suggestions() {
  const { toast } = useToast();
  const form = useForm<InsertSuggestion>({
    resolver: zodResolver(insertSuggestionSchema),
    defaultValues: {
      name: "",
      email: "",
      whatsapp: "",
      content: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertSuggestion) => {
      await apiRequest("POST", "/api/suggestions", data);
    },
    onSuccess: () => {
      toast({
        title: "تم استلام اقتراحك الذهبي! 🏆",
        description: "شكراً لك! لقد تأهلت الآن للحصول على جلستك المجانية مع كوتش حمزاوي. سنتواصل معك قريباً.",
      });
      form.reset();
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "عذراً، حدث خطأ",
        description: "تأكد من إدخال البيانات بشكل صحيح وحاول مرة أخرى.",
      });
    },
  });

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white relative overflow-hidden bg-gradient-mesh">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 max-w-3xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary/20 border border-primary/30 mb-8 relative"
          >
            <Lightbulb className="w-10 h-10 text-primary animate-pulse" />
            <Sparkles className="absolute -top-2 -right-2 text-accent w-6 h-6 animate-bounce" />
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl font-black mb-6 italic tracking-tighter uppercase">
            صندوق <span className="text-primary drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]">الإبداع</span>
          </h1>
          
          <p className="text-xl text-gray-400 max-w-xl mx-auto font-medium">
            رأيك يهمنا لبناء مستقبل أكاديمية <span className="text-white font-bold">HY ACADEMY</span>
          </p>
        </motion.div>

        {/* Reward Banner */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-primary/10 border-2 border-primary/30 rounded-3xl p-6 mb-12 flex items-center gap-6 relative overflow-hidden group hover:border-primary/50 transition-colors shadow-[0_0_30px_rgba(34,197,94,0.1)]"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Trophy size={120} />
          </div>
          <div className="w-16 h-16 shrink-0 bg-primary rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.4)]">
            <Gift className="text-black w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-bold text-primary">هدية خاصة للمبدعين! 🎁</h3>
            <p className="text-gray-300">قدم اقتراحك الآن واحصل على <span className="text-white font-bold underline decoration-primary decoration-2 underline-offset-4">جلسة مجانية 1:1</span> مع <span className="text-primary font-black uppercase">Coach Hamzawy</span> لتطوير مستواك.</p>
          </div>
        </motion.div>

        {/* Benefits Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12"
        >
          {[
            { title: "تحليل اللعب", desc: "نظرة عميقة على أسلوبك في القتال." },
            { title: "ضبط الحساسية", desc: "أيم مسطرة مع أفضل الإعدادات." },
            { title: "إدارة الفريق", desc: "تعلم كيف تقود فريقك كالمحترفين." }
          ].map((item, i) => (
            <div key={i} className="bg-white/5 border border-white/10 p-4 rounded-2xl text-center group hover:bg-primary/5 transition-colors">
              <CheckCircle2 className="w-6 h-6 text-primary mx-auto mb-2 opacity-50 group-hover:opacity-100 transition-opacity" />
              <h4 className="font-bold text-sm mb-1">{item.title}</h4>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-zinc-900/40 backdrop-blur-xl border border-white/10 p-10 rounded-[40px] shadow-2xl relative"
        >
          <div className="absolute -top-4 -left-4 bg-accent p-3 rounded-2xl shadow-lg rotate-[-10deg]">
            <MessageSquare className="text-white w-6 h-6" />
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-400 font-bold mb-2 block">الاسم بالكامل</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="مثال: حمزة أحمد" 
                          className="bg-white/5 border-white/10 rounded-2xl h-14 px-6 focus:border-primary focus:ring-primary/20 transition-all text-lg" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-400 font-bold mb-2 block">البريد الإلكتروني</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="name@coach.com" 
                          className="bg-white/5 border-white/10 rounded-2xl h-14 px-6 focus:border-primary focus:ring-primary/20 transition-all text-lg" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="whatsapp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-400 font-bold mb-2 block">رقم الواتساب (للتواصل بخصوص الجلسة)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="010XXXXXXXX" 
                        className="bg-white/5 border-white/10 rounded-2xl h-14 px-6 focus:border-primary focus:ring-primary/20 transition-all text-lg" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-400 font-bold mb-2 block">تفاصيل الاقتراح</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="أخبرنا عن رؤيتك أو التعديلات التي تقترحها.. كن مبدعاً!" 
                        className="bg-white/5 border-white/10 rounded-3xl min-h-[180px] p-6 focus:border-primary focus:ring-primary/20 transition-all text-lg resize-none" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-black font-black h-16 rounded-2xl text-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-[0_10px_30px_rgba(34,197,94,0.3)] flex items-center justify-center gap-3"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? (
                  <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-6 w-6 border-2 border-black border-t-transparent rounded-full" /> جاري الإرسال...</>
                ) : (
                  <>أرسل الفكرة واحصل على جلستك <Send className="h-6 w-6" /></>
                )}
              </Button>

              <p className="text-center text-gray-500 text-sm italic">
                * تطبق الشروط والأحكام. سيتم اختيار الاقتراحات الأكثر تميزاً للجلسات الشخصية.
              </p>
            </form>
          </Form>
        </motion.div>
      </div>
    </div>
  );
}
