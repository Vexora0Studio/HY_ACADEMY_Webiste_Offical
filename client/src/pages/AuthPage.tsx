import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, LogIn, UserPlus, Mail, ShieldCheck, Zap, Lock, Eye, EyeOff, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Tilt3DCard } from "@/components/Tilt3DCard";

export default function AuthPage() {
  const { user, loginWithGoogle, loginWithEmail, registerWithEmail, createInstantAccount, isLoading, isCreatingAccount } = useAuth();
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("login");

  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const loginForm = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm({
    defaultValues: {
      email: "",
      password: "",
      displayName: "",
    },
  });

  const onLogin = (data: any) => {
    loginWithEmail(data.email, data.password);
  };

  const onRegister = (data: any) => {
    registerWithEmail(data.email, data.password, data.displayName);
  };

  const handleGoogleLogin = () => {
    loginWithGoogle();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black/35 p-4 pt-24 relative overflow-hidden selection:bg-primary/30">
      {/* Tactical Background Visuals */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-scanlines opacity-[0.03]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0)_0%,rgba(0,0,0,0.68)_100%)]" />
        
        {/* Animated HUD Grid */}
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(var(--primary) 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[450px] relative z-10"
      >
        {/* Decorative HUD Elements */}
        <div className="absolute -top-12 -left-12 w-24 h-24 border-t-2 border-l-2 border-primary/30 rounded-tl-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-24 h-24 border-b-2 border-r-2 border-primary/30 rounded-br-3xl pointer-events-none" />

        <Tilt3DCard maxTilt={3} className="rounded-xl">
        <Card className="bg-zinc-900/70 backdrop-blur-2xl border-white/10 relative overflow-hidden group shadow-[0_0_50px_rgba(0,0,0,0.6)]">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          
          <CardHeader className="text-center pb-8 pt-10">
            <motion.div 
               initial={{ y: -20 }}
               animate={{ y: 0 }}
               className="inline-flex items-center justify-center mb-6"
            >
               <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl animate-pulse rounded-full" />
                  <Target className="w-10 h-10 text-primary relative z-10" />
               </div>
            </motion.div>
            
            <CardTitle className="text-4xl font-black italic tracking-tighter uppercase mb-2">
              <span className="text-white">دخول</span> <span className="text-primary italic">النظام</span>
            </CardTitle>
            <CardDescription className="text-gray-500 font-bold text-xs uppercase tracking-[0.3em]">
              مطلوب تصريح دخول لنظام HY
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-black/40 border border-white/5 p-1 rounded-2xl mb-10 h-14">
                <TabsTrigger 
                  value="login" 
                  className="rounded-xl font-black uppercase tracking-widest text-xs data-[state=active]:bg-primary data-[state=active]:text-black transition-all"
                >
                  تسجيل دخول
                </TabsTrigger>
                <TabsTrigger 
                  value="register" 
                  className="rounded-xl font-black uppercase tracking-widest text-xs data-[state=active]:bg-primary data-[state=active]:text-black transition-all"
                >
                  حساب جديد
                </TabsTrigger>
              </TabsList>

              <AnimatePresence mode="wait">
                {activeTab === "login" && (
                  <TabsContent value="login" key="login" forceMount>
                    <motion.div
                      key="login-motion"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                    >
                      <Form {...loginForm}>
                        <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-6">
                          <FormField
                            control={loginForm.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-gray-500">المعرف الآمن (البريد)</FormLabel>
                                <FormControl>
                                  <div className="relative group">
                                     <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 transition-colors group-focus-within:text-primary" />
                                     <Input {...field} placeholder="البريد الإلكتروني" className="h-14 bg-black/40 border-white/5 focus:border-primary/50 pl-12 rounded-2xl transition-all text-right" />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={loginForm.control}
                            name="password"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-gray-500">رمز الوصول (كلمة السر)</FormLabel>
                                <FormControl>
                                  <div className="relative group">
                                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 transition-colors group-focus-within:text-primary" />
                                     <Input 
                                        type={showPassword ? "text" : "password"} 
                                        {...field} 
                                        placeholder="••••••••"
                                        className="h-14 bg-black/40 border-white/5 focus:border-primary/50 pl-12 pr-12 rounded-2xl transition-all text-right" 
                                     />
                                     <button 
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white transition-colors"
                                     >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                     </button>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <Button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full h-16 bg-primary text-black font-black text-lg hover:bg-primary/90 rounded-2xl shadow-[0_10px_30px_rgba(34,197,94,0.2)] group hover:scale-[1.02] active:scale-[0.98] transition-all"
                          >
                            {isLoading ? <Loader2 className="animate-spin" /> : <div className="flex items-center gap-2"><LogIn size={20} /> بدء الجلسة</div>}
                          </Button>
                        </form>
                      </Form>
                    </motion.div>
                  </TabsContent>
                )}

                {activeTab === "register" && (
                  <TabsContent value="register" key="register" forceMount>
                    <motion.div
                      key="register-motion"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                    >
                      <Form {...registerForm}>
                        <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-6">
                          <FormField
                            control={registerForm.control}
                            name="displayName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-gray-500">الاسم التكتيكي</FormLabel>
                                <FormControl>
                                  <div className="relative group">
                                     <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 transition-colors group-focus-within:text-primary" />
                                     <Input {...field} placeholder="اسم الكوتش / اللاعب" className="h-14 bg-black/40 border-white/5 focus:border-primary/50 pl-12 rounded-2xl transition-all text-right" />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={registerForm.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-gray-500">المعرف الآمن</FormLabel>
                                <FormControl>
                                  <div className="relative group">
                                     <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 transition-colors group-focus-within:text-primary" />
                                     <Input {...field} placeholder="البريد الإلكتروني" className="h-14 bg-black/40 border-white/5 focus:border-primary/50 pl-12 rounded-2xl transition-all text-right" />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={registerForm.control}
                            name="password"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-gray-500">بروتوكول الحماية (الباسورد)</FormLabel>
                                <FormControl>
                                  <div className="relative group">
                                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 transition-colors group-focus-within:text-primary" />
                                     <Input 
                                        type="password" 
                                        {...field} 
                                        placeholder="••••••••" 
                                        className="h-14 bg-black/40 border-white/5 focus:border-primary/50 pl-12 rounded-2xl transition-all text-right" 
                                     />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <Button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full h-16 bg-primary text-black font-black text-lg hover:bg-primary/90 rounded-2xl shadow-[0_10px_30px_rgba(34,197,94,0.2)] group hover:scale-[1.02] active:scale-[0.98] transition-all"
                          >
                            {isLoading ? <Loader2 className="animate-spin" /> : <div className="flex items-center gap-2"><UserPlus size={20} /> إنشاء بروتوكول</div>}
                          </Button>
                        </form>
                      </Form>
                    </motion.div>
                  </TabsContent>
                )}
              </AnimatePresence>
            </Tabs>

            <div className="relative my-8 group">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5 group-hover:border-primary/20 transition-colors" />
              </div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.4em]">
                <span className="bg-zinc-900/40 px-4 text-gray-600 group-hover:text-gray-400 transition-colors backdrop-blur-md">ارتباط خارجي آمن</span>
              </div>
            </div>

            <div className="space-y-3">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  type="button"
                  onClick={() => createInstantAccount()}
                  disabled={isLoading || isCreatingAccount}
                  className="hy-btn-3d w-full h-14 bg-primary text-black hover:bg-primary/90 rounded-2xl font-black text-base transition-all gap-3 shadow-[0_10px_28px_rgba(34,197,94,0.28)]"
                >
                  {isCreatingAccount ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <UserPlus size={20} />
                      <span>إنشاء حساب جديد</span>
                    </>
                  )}
                </Button>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  variant="outline" 
                  className="w-full h-16 border-primary/20 bg-primary/5 hover:bg-primary/10 hover:border-primary/40 rounded-2xl font-black text-sm uppercase tracking-[0.2em] text-white transition-all gap-4 shadow-[0_0_20px_rgba(34,197,94,0.05)] relative overflow-hidden"
                  onClick={handleGoogleLogin}
                  disabled={isLoading || isCreatingAccount}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer" />
                  <div className="p-2 bg-white rounded-lg group-hover:scale-110 transition-transform">
                    <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 shadow-sm" referrerPolicy="no-referrer" loading="lazy" decoding="async" />
                  </div>
                  <span className="relative z-10">الارتباط عبر بروتوكول Google</span>
                </Button>
              </motion.div>
            </div>
          </CardContent>

          {/* Bottom Security Badge */}
          <div className="p-6 bg-primary/5 flex items-center justify-between border-t border-white/5">
            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-600">
               <ShieldCheck size={12} className="text-primary" />
               ENCRYPTED AES-256
            </div>
            <div className="text-[8px] font-black text-gray-700 tracking-tighter uppercase italic">HY ACADEMY SYSTEM V4.0</div>
          </div>
        </Card>
        </Tilt3DCard>

        {/* Global Footer Credits */}
        <div className="mt-8 text-center">
           <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-700 mb-2">Designed for the Elite</p>
           <div className="flex items-center justify-center gap-4">
              <div className="w-8 h-[1px] bg-white/5" />
              <Zap size={14} className="text-primary/40" />
              <div className="w-8 h-[1px] bg-white/5" />
           </div>
        </div>
      </motion.div>
    </div>
  );
}
