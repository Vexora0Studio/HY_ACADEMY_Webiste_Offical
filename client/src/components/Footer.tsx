import { Link } from "wouter";
import { motion } from "framer-motion";
import { Sparkles, Instagram, Video, Send, Twitter, Bug } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { BugReportModal } from "./BugReportModal";

export function Footer() {
  const { user } = useAuth();
  
  return (
    <footer className="bg-card border-t border-border py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-8 pb-8 border-b border-border/50">
          <div className="flex items-center space-x-2 group">
            <motion.div 
              whileTap={{ rotate: 360 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              className="w-12 h-12 rounded-lg overflow-hidden border border-primary/20 bg-black/50 p-0.5 group-hover:border-primary/50 transition-colors cursor-pointer"
            >
              <img 
                src="https://cdn.discordapp.com/attachments/1422490960167702553/1494973768865546290/IMG_20251101_041022_375.webp?ex=69e48e51&is=69e33cd1&hm=318b6ac86946ffea267d7c524807ffa8ac6ee089dbeefce5e126c5f1ec5ab178&" 
                alt="HY Academy Logo"
                className="w-full h-full object-cover rounded-md"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
              />
            </motion.div>
            <Link href="/">
              <span className="font-display font-bold text-xl tracking-tighter mr-2 cursor-pointer">
                HY<span className="text-primary"> ACADEMY</span>
              </span>
            </Link>
          </div>

          {user && (
            <div className="flex items-center space-x-4 flex-wrap justify-center gap-4">
              <a href="https://www.tiktok.com/@c_hamzawy" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 hover:bg-primary/20 rounded-full transition-all group">
                <Video className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </a>
              <a href="https://www.instagram.com/trainer_hamzawy" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 hover:bg-primary/20 rounded-full transition-all group">
                <Instagram className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </a>
              <a href="https://t.me/hy_academy" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 hover:bg-primary/20 rounded-full transition-all group">
                <Send className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </a>
              <a href="https://x.com/c_hamzawy" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 hover:bg-primary/20 rounded-full transition-all group">
                <Twitter className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-6">
            <Link href="/auth" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              تسجيل دخول
            </Link>
            <BugReportModal />
          </div>
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} HY Academy. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
