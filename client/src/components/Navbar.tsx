import { Link, useLocation } from "wouter";
import { Menu, X, Sparkles, LogOut, User as UserIcon, Inbox, Video, UserPlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { ADMIN_EMAILS } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/services", label: "الخدمات" },
  { href: "/pricing", label: "التدريب" },
  { href: "/social", label: "حساباتنا" },
  { href: "/files", label: "ملفات" },
  { href: "/analysis", label: "تحليل" },
  { href: "/montage", label: "مونتاج" },
  { href: "/ai-assistant", label: "ذكاء اصطناعي" },
  { href: "/consultations", label: "الاستشارات" },
  { href: "/suggestions", label: "اقتراحات" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { user, userProfile, logout, createInstantAccount, isCreatingAccount } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-2 group cursor-pointer">
            <motion.div 
              whileTap={{ rotate: 360 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              className="w-12 h-12 rounded-xl overflow-hidden border border-primary/30 shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300"
              onClick={(e) => {
                // We keep the link functionality but adds the spin
                // If it's wrapped in a Link, the Link handles navigation.
              }}
            >
              <img 
                src="https://cdn.discordapp.com/attachments/1422490960167702553/1494973768865546290/IMG_20251101_041022_375.webp?ex=69e48e51&is=69e33cd1&hm=318b6ac86946ffea267d7c524807ffa8ac6ee089dbeefce5e126c5f1ec5ab178&" 
                alt="HY Academy Logo"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
              />
            </motion.div>
            <Link href="/">
              <span className="font-display font-bold text-2xl tracking-tighter cursor-pointer">
                HY<span className="text-primary"> ACADEMY</span>
              </span>
            </Link>
          </div>

          {/* System Status Indicator */}
          <div className="hidden lg:flex items-center gap-6 px-6 border-x border-white/5 h-full">
             <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-500">AI_CORE: ONLINE</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-500">DATABASE: SYNCED</span>
             </div>
          </div>

          <div className="hidden xl:flex items-center flex-1 px-8 overflow-hidden pointer-events-none">
             <div className="flex gap-12 animate-marquee-slow whitespace-nowrap">
                {[
                  "LATEST: HY AI v4.8 DEPLOYED",
                  "UPDATE: NEW MONTAGE TEMPLATES AVAILABLE",
                  "BREACH: SYSTEM INTEGRITY 100%",
                  "ENROLLMENT: PLAYER DEVELOPMENT PROTOCOL ACTIVE",
                  "STATUS: HY_STUDIO ONLINE"
                ].map((text, i) => (
                  <span key={i} className="text-[8px] font-black italic uppercase tracking-[0.4em] text-primary/30">{text}</span>
                ))}
             </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {links.map((link) => {
              // Hide Social link if not logged in
              if (link.href === "/social" && !user) return null;
              
              return (
                <Link key={link.href} href={link.href} className={`text-sm font-medium transition-colors hover:text-primary ${location === link.href ? "text-primary" : "text-muted-foreground"}`}>
                  {link.label}
                </Link>
              );
            })}
            
            {!!(user?.email && ADMIN_EMAILS.includes(user.email) && user.email !== "Fares.admin@gmail.com") && (
              <Link href="/admin/inbox" className={`text-sm font-bold transition-colors text-primary flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20 hover:bg-primary/20 ${location === "/admin/inbox" ? "bg-primary/20" : ""}`}>
                <Inbox size={14} /> لوحة التحكم
              </Link>
            )}

            {user?.email === "Fares.admin@gmail.com" && (
              <Link href="/admin/edit" className={`text-sm font-bold transition-colors text-purple-400 flex items-center gap-1 bg-purple-500/10 px-3 py-1.5 rounded-full border border-purple-500/20 hover:bg-purple-500/20 ${location === "/admin/edit" ? "bg-purple-500/20" : ""}`}>
                <Video size={14} /> لوحة Edit
              </Link>
            )}
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:ring-2 hover:ring-primary/50 hover:shadow-[0_0_20px_rgba(34,197,94,0.35)] transition-all duration-300">
                    <Avatar className="h-10 w-10 border border-primary/30">
                      <AvatarImage src={user.photoURL || ""} alt={user.displayName || user.email || ""} />
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">
                        {(user.displayName || user.email || "U").charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 bg-zinc-950/90 backdrop-blur-xl border-white/10 shadow-2xl" align="end" forceMount>
                  <div className="flex items-center justify-start gap-3 p-3 border-b border-white/5">
                    <div className="flex flex-col space-y-1 min-w-0">
                      <p className="text-sm font-bold leading-none text-white truncate">{user.displayName || "عضو HY Academy"}</p>
                      <p className="text-xs leading-none text-muted-foreground truncate">{user.email}</p>
                      {userProfile && (
                        <p className="text-[11px] font-bold text-primary pt-1">
                          {ADMIN_EMAILS.includes(user.email || "") ? "حساب إداري" : `زيارة رقم ${userProfile.loginCount || 1}`}
                        </p>
                      )}
                    </div>
                  </div>
                  <Link href="/profile">
                    <DropdownMenuItem className="text-zinc-200 focus:text-white cursor-pointer mt-1">
                      <UserIcon className="mr-2 h-4 w-4 text-primary" />
                      <span>الملف الشخصي</span>
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuItem 
                    className="text-red-500 focus:text-red-500 cursor-pointer"
                    onClick={() => logout()}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>تسجيل خروج</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => createInstantAccount()}
                  disabled={isCreatingAccount}
                  className="hy-btn-3d border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 font-bold gap-1.5"
                >
                  {isCreatingAccount ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  <span>حساب جديد</span>
                </Button>
                <Link href="/auth">
                  <Button className="hy-btn-3d bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-lg shadow-primary/20">
                    تسجيل دخول
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-foreground p-2">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background/95 backdrop-blur-xl border-b border-white/10 overflow-y-auto max-h-[calc(100vh-80px)] scrollbar-hide"
          >
            <div className="px-4 py-8 space-y-2">
              {links.map((link) => {
                if (link.href === "/social" && !user) return null;
                
                return (
                  <Link key={link.href} href={link.href} onClick={() => setIsOpen(false)}>
                    <div className={`block px-6 py-4 rounded-2xl font-black italic tracking-tighter uppercase text-sm transition-all ${location === link.href ? "bg-primary/20 text-primary border border-primary/20" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"}`}>
                      <div className="flex items-center justify-between">
                        {link.label}
                        {location === link.href && <motion.div layoutId="active" className="w-1.5 h-1.5 rounded-full bg-primary" />}
                      </div>
                    </div>
                  </Link>
                );
              })}

              {!!(user?.email && ADMIN_EMAILS.includes(user.email) && user.email !== "Fares.admin@gmail.com") && (
                <Link href="/admin/inbox" onClick={() => setIsOpen(false)}>
                  <div className={`block px-6 py-4 rounded-2xl font-black italic tracking-tighter uppercase text-sm transition-all ${location === "/admin/inbox" ? "bg-primary/20 text-primary border border-primary/20" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Inbox size={18} />
                        {"لوحة التحكم"}
                      </div>
                      {location === "/admin/inbox" && <motion.div layoutId="active" className="w-1.5 h-1.5 rounded-full bg-primary" />}
                    </div>
                  </div>
                </Link>
              )}
              
              {user?.email === "Fares.admin@gmail.com" && (
                <Link href="/admin/edit" onClick={() => setIsOpen(false)}>
                  <div className={`block px-6 py-4 rounded-2xl font-black italic tracking-tighter uppercase text-sm transition-all ${location === "/admin/edit" ? "bg-purple-500/20 text-purple-400 border border-purple-500/20" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Video size={18} />
                        {"لوحة Edit"}
                      </div>
                      {location === "/admin/edit" && <motion.div layoutId="active" className="w-1.5 h-1.5 rounded-full bg-purple-400" />}
                    </div>
                  </div>
                </Link>
              )}
              
              {user ? (
                <div className="pt-6 mt-4 border-t border-white/5 space-y-4">
                  <div className="flex items-center gap-4 px-6 py-4 bg-white/5 rounded-3xl border border-white/5">
                    <Avatar className="h-12 w-12 border-2 border-primary/20 shadow-glow">
                      <AvatarImage src={user.photoURL || ""} />
                      <AvatarFallback className="bg-primary/10 text-primary">{(user.displayName || user.email || "U").charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-black italic tracking-tighter text-white truncate uppercase">{user.displayName || "USER_PROTOCOL"}</div>
                      <div className="text-[10px] font-mono text-gray-500 truncate">{user.email}</div>
                    </div>
                  </div>
                  <Link href="/profile" onClick={() => setIsOpen(false)}>
                    <Button
                      variant="outline"
                      className="w-full h-12 rounded-2xl justify-start border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 font-bold gap-3"
                    >
                      <UserIcon className="h-5 w-5" />
                      <span>الملف الشخصي والتقدم</span>
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    className="w-full h-14 rounded-2xl justify-start text-red-500 hover:text-red-500 hover:bg-red-500/10 font-bold italic uppercase tracking-tighter"
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                  >
                    <LogOut className="mr-3 h-5 w-5" />
                    تسجيل خروج [EXIT]
                  </Button>
                </div>
              ) : (
                <div className="pt-6 mt-4 border-t border-white/5 space-y-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isCreatingAccount}
                    onClick={async () => {
                      const ok = await createInstantAccount();
                      if (ok) setIsOpen(false);
                    }}
                    className="hy-btn-3d w-full h-14 border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 font-black text-base rounded-2xl gap-2"
                  >
                    {isCreatingAccount ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
                    <span>إنشاء حساب جديد</span>
                  </Button>
                  <Link href="/auth" onClick={() => setIsOpen(false)}>
                    <Button className="hy-btn-3d w-full h-16 bg-primary text-black font-black italic uppercase tracking-widest text-lg rounded-2xl shadow-xl shadow-primary/20 active:scale-95 transition-all">
                      تسجيل دخول [AUTH]
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
