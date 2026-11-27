import { useQuery } from "@tanstack/react-query";
import { Suggestion, ADMIN_EMAILS, Task } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { 
  Inbox, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MessageSquare, 
  Loader2, 
  Search,
  ChevronRight,
  ShieldCheck,
  ClipboardList,
  CheckCircle2,
  Clock,
  Sparkles,
  Activity,
  Users,
  Copy,
  BarChart3,
  UserCheck,
  Trash2,
  RefreshCw,
  AlertCircle,
  KeyRound,
  ExternalLink,
  Send
} from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskDialog } from "@/components/TaskDialog";
import { OwnerAssistant } from "@/components/OwnerAssistant";
import { BroadcastDialog } from "@/components/BroadcastDialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AdminInbox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  // Check if current user is an admin
  const isOwner = !!(user?.email && ADMIN_EMAILS.includes(user.email) && user.email !== "Fares.admin@gmail.com");

  const { data: stats, refetch: refetchStats } = useQuery<{ totalSuggestions: number; totalTasks: number; pendingTasks: number; totalEmails: number }>({
    queryKey: ["/api/admin/stats"],
    enabled: isOwner,
  });

  const { data: configStatus, refetch: refetchConfig } = useQuery<{ 
    emailConfigured: boolean; 
    emailActive: boolean; 
    authFailed: boolean; 
    user?: string; 
    lastError?: string; 
  }>({
    queryKey: ["/api/admin/config-status"],
    enabled: isOwner,
  });

  const [testingEmail, setTestingEmail] = useState(false);

  const handleTestEmail = async () => {
    setTestingEmail(true);
    try {
      const res = await apiRequest("POST", "/api/admin/test-email", { to: user?.email });
      const data = await res.json();
      if (data.success) {
        toast({
          title: "تم الإرسال بنجاح ✅",
          description: data.message,
        });
      } else {
        toast({
          title: "تنبيه في إعدادات البريد ⚠️",
          description: data.error,
          variant: "destructive",
        });
      }
      refetchConfig();
    } catch (err: any) {
      toast({
        title: "خطأ أثناء التجربة",
        description: err.message || "فشل الاتصال بخدمة البريد",
        variant: "destructive",
      });
      refetchConfig();
    } finally {
      setTestingEmail(false);
    }
  };

  const { data: emailsList } = useQuery<string[]>({
    queryKey: ["/api/admin/emails"],
    enabled: isOwner,
  });

  const { data: suggestions, isLoading: suggestionsLoading } = useQuery<Suggestion[]>({
    queryKey: ["/api/suggestions"],
    enabled: isOwner,
  });

  const deleteSuggestionMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/suggestions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تم الحذف", description: "تم حذف الاقتراح بنجاح" });
    },
  });

  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    enabled: isOwner,
  });

  if (!user || !isOwner) {
    return <Redirect href="/" />;
  }

  const suggestionList = suggestions || [];
  const taskList = tasks || [];

  const filteredSuggestions = suggestionList.filter((s: Suggestion) => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTasks = taskList.filter((t: Task) =>
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.assignedTo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white bg-gradient-mesh relative overflow-hidden">
      {/* Decorative Circles */}
      <div className="absolute top-20 right-[-10%] w-[500px] h-[500px] bg-primary/20 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-20 left-[-10%] w-[500px] h-[500px] bg-accent/20 blur-[150px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <header className="mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/20 border border-primary/30 rounded-2xl">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-4xl font-black italic uppercase tracking-tighter">لوحة التحكم</h1>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
                    وصول الأدمن: {user.email}
                  </div>
                  <button 
                    onClick={() => {
                      refetchStats();
                      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
                      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
                      queryClient.invalidateQueries({ queryKey: ["/api/admin/emails"] });
                    }}
                    className="p-1 hover:text-primary transition-colors"
                    title="تحديث البيانات"
                  >
                    <RefreshCw size={14} className={suggestionsLoading ? "animate-spin" : ""} />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {configStatus?.emailActive ? (
                <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3.5 py-2 rounded-xl text-xs font-bold">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>خدمة البريد مفعّلة</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-300 px-3.5 py-2 rounded-xl text-xs font-bold">
                  <AlertCircle size={14} className="text-amber-400" />
                  <span>{configStatus?.authFailed ? "كلمة مرور التطبيقات مطلوبة" : "خدمة البريد غير مفعّلة"}</span>
                </div>
              )}
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleTestEmail}
                disabled={testingEmail}
                className="bg-white/5 border-white/10 hover:bg-white/10 text-xs rounded-xl h-10 px-3.5 gap-1.5"
                title="إرسال بريد تجريبي للتحقق من الاتصال"
              >
                {testingEmail ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                <span>تجربة البريد</span>
              </Button>

              <BroadcastDialog />
              <TaskDialog />
            </div>
          </motion.div>

          {/* Email Setup Notice Banner when Auth Fails or Missing */}
          {!configStatus?.emailActive && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 p-6 rounded-3xl bg-gradient-to-r from-amber-950/40 via-zinc-900 to-zinc-950 border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                  <KeyRound size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-amber-200 mb-1">
                    {configStatus?.authFailed 
                      ? "تنبيه: تم رفض تسجيل الدخول بـ Gmail (خطأ 535-5.7.8)" 
                      : "إعداد خدمة إشعارات البريد الإلكتروني"}
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    جوجل تتطلب استخدام <strong>كلمة مرور التطبيقات (App Password)</strong> المكونة من 16 حرفاً بدلاً من كلمة مرور الحساب العادية.
                    قم بتفعيل التحقق بخطوتين في حسابك ثم توليد كلمة مرور التطبيقات من الرابط التالي وضعها في متغير <code>GMAIL_APP_PASSWORD</code>.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <a
                  href="https://myaccount.google.com/apppasswords"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/30 text-amber-300 text-xs font-bold transition-all"
                >
                  <span>توليد App Password</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </motion.div>
          )}

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            {[
              { label: "إجمالي الاقتراحات", value: stats?.totalSuggestions || 0, icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-500/10" },
              { label: "المهام النشطة", value: stats?.pendingTasks || 0, icon: Activity, color: "text-orange-500", bg: "bg-orange-500/10" },
              { label: "المستخدمين النشطين", value: stats?.totalEmails || 0, icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
              { label: "إجمالي المهام", value: stats?.totalTasks || 0, icon: BarChart3, color: "text-primary", bg: "bg-primary/10" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-zinc-900 shadow-xl border border-white/5 rounded-[2.5rem] p-7 flex items-center gap-6"
              >
                <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center border border-white/5`}>
                  <stat.icon className={`w-7 h-7 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">{stat.label}</p>
                  <p className="text-3xl font-black italic tracking-tighter">{stat.value}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <Tabs defaultValue="suggestions" className="w-full">
            <TabsList className="bg-white/5 border border-white/10 p-1 rounded-2xl mb-8 flex flex-wrap h-auto gap-2">
              <TabsTrigger value="suggestions" className="rounded-xl px-8 h-12 data-[state=active]:bg-primary data-[state=active]:text-black gap-2">
                <Inbox size={18} /> سجل الاقتراحات
                <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">{suggestionList.length}</span>
              </TabsTrigger>
              <TabsTrigger value="tasks" className="rounded-xl px-8 h-12 data-[state=active]:bg-primary data-[state=active]:text-black gap-2">
                <ClipboardList size={18} /> مدير المهام
                <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">{taskList.length}</span>
              </TabsTrigger>
              <TabsTrigger value="emails" className="rounded-xl px-8 h-12 data-[state=active]:bg-primary data-[state=active]:text-black gap-2">
                <Users size={18} /> قائمة البريد
                <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">{emailsList?.length || 0}</span>
              </TabsTrigger>
              <TabsTrigger value="owner" className="rounded-xl px-8 h-12 data-[state=active]:bg-primary data-[state=active]:text-black gap-2">
                <Sparkles size={18} /> خبير ببجي الذكي
              </TabsTrigger>
            </TabsList>

            <div className="relative max-w-xl mb-8">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
              <Input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث في السجلات..."
                className="bg-white/5 border-white/10 h-14 pl-12 rounded-2xl focus:border-primary transition-all text-lg"
              />
            </div>

            <TabsContent value="suggestions">
              {suggestionsLoading ? (
                <div className="flex flex-col items-center justify-center py-32">
                  <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                  <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">جاري جلب المعلومات...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  <AnimatePresence>
                    {filteredSuggestions?.length === 0 ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-24 bg-white/5 rounded-[40px] border border-dashed border-white/10"
                      >
                        <MessageSquare size={64} className="mx-auto text-white/10 mb-4" />
                        <p className="text-gray-500">لا توجد اقتراحات حالياً.</p>
                      </motion.div>
                    ) : (
                      [...filteredSuggestions].sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()).map((s, i) => (
                        <motion.div
                          key={s.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="group bg-zinc-900/40 backdrop-blur-xl border border-white/10 hover:border-primary/40 rounded-[32px] overflow-hidden transition-all duration-300"
                        >
                          <div className="p-8">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                              <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                  <User className="text-primary w-6 h-6" />
                                </div>
                                <div>
                                  <h3 className="text-xl font-bold">{s.name}</h3>
                                  <div className="flex items-center gap-3 text-sm text-gray-400 mt-1">
                                    <span className="flex items-center gap-1"><Mail size={12} /> {s.email}</span>
                                    <span className="w-1 h-1 bg-white/20 rounded-full" />
                                    <span className="flex items-center gap-1 text-primary"><Phone size={12} /> {s.whatsapp}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-xs font-bold text-gray-400">
                                  <Calendar size={14} />
                                  {new Date(s.createdAt!).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </div>
                                <a 
                                  href={`https://wa.me/${s.whatsapp.startsWith('0') ? '2' + s.whatsapp : s.whatsapp}`} 
                                  target="_blank" 
                                  rel="noreferrer"
                                  className="bg-primary hover:bg-primary/90 text-black px-4 py-2 rounded-xl font-bold text-xs transition-colors flex items-center gap-2"
                                >
                                  واتساب <ChevronRight size={14} />
                                </a>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  onClick={() => deleteSuggestionMutation.mutate(s.id)}
                                  disabled={deleteSuggestionMutation.isPending}
                                  className="text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl"
                                >
                                  <Trash2 size={18} />
                                </Button>
                              </div>
                            </div>
                            <div className="bg-white/5 p-6 rounded-2xl border border-white/5 relative">
                              <MessageSquare className="absolute top-4 right-4 text-white/5 w-12 h-12" />
                              <p className="text-gray-300 leading-relaxed italic relative z-10">"{s.content}"</p>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              )}
            </TabsContent>

            <TabsContent value="tasks">
              {tasksLoading ? (
                <div className="flex flex-col items-center justify-center py-32">
                  <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                  <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">جاري جلب المهام...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  <AnimatePresence>
                    {filteredTasks?.length === 0 ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-24 bg-white/5 rounded-[40px] border border-dashed border-white/10"
                      >
                        <ClipboardList size={64} className="mx-auto text-white/10 mb-4" />
                        <p className="text-gray-500">لا توجد مهام موكلة حالياً.</p>
                      </motion.div>
                    ) : (
                      [...filteredTasks].sort((a, b) => new Date(b.deadline!).getTime() - new Date(a.deadline!).getTime()).map((t, i) => {
                        const isOverdue = new Date(t.deadline) < new Date() && t.status !== 'completed';
                        return (
                          <motion.div
                            key={t.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="group bg-zinc-900/40 backdrop-blur-xl border border-white/10 hover:border-primary/40 rounded-[32px] overflow-hidden transition-all duration-300"
                          >
                            <div className="p-8">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                                <div className="flex items-center gap-4">
                                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${t.status === 'completed' ? 'bg-green-500/10 border-green-500/20' : 'bg-primary/10 border-primary/20'}`}>
                                    {t.status === 'completed' ? <CheckCircle2 className="text-green-500 w-6 h-6" /> : <Clock className="text-primary w-6 h-6" />}
                                  </div>
                                  <div>
                                    <h3 className="text-xl font-bold">{t.title}</h3>
                                    <div className="flex items-center gap-3 text-sm text-gray-400 mt-1">
                                      <span className="flex items-center gap-1"><User size={12} /> {t.assignedTo}</span>
                                      <span className="w-1 h-1 bg-white/20 rounded-full" />
                                      <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-400' : ''}`}>
                                        <Calendar size={12} /> 
                                        موعد: {new Date(t.deadline).toLocaleDateString('ar-EG')}
                                        {isOverdue && " (متأخر)"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest ${
                                    t.status === 'completed' ? 'bg-green-500/20 text-green-500 border border-green-500/30' :
                                    t.status === 'in-progress' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                                    'bg-primary/20 text-primary border border-primary/30'
                                  }`}>
                                    {t.status === 'completed' ? 'مكتملة' : t.status === 'in-progress' ? 'قيد التنفيذ' : 'بالانتظار'}
                                  </span>
                                  {t.notified && (
                                    <span className="flex items-center gap-1 text-[10px] text-zinc-500 uppercase font-bold">
                                      <Mail size={10} /> تم إرسال تنبيه
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                                <p className="text-gray-300 leading-relaxed italic">"{t.description}"</p>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="emails">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(emailsList || []).filter(e => e.toLowerCase().includes(searchTerm.toLowerCase())).map((email, i) => (
                  <motion.div
                    key={email}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between group hover:bg-white/10 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-primary" />
                      </div>
                      <div className="max-w-[200px]">
                        <p className="text-sm font-bold truncate">{email}</p>
                        <p className="text-[10px] text-gray-500 font-mono">جهة اتصال مكتشفة</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-lg hover:bg-primary/20 group-hover:text-primary transition-all"
                      onClick={() => {
                        navigator.clipboard.writeText(email);
                      }}
                    >
                      <Copy size={16} />
                    </Button>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="owner">
              <OwnerAssistant />
            </TabsContent>
          </Tabs>
        </header>
      </div>
    </div>
  );
}
