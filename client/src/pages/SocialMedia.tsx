import { motion } from "framer-motion";
import { Video, Instagram, Send, Twitter } from "lucide-react";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function SocialMedia() {
  return (
    <div className="min-h-screen pt-24 pb-12 bg-[#050505] relative overflow-hidden">
      {/* Animated Grid Background */}
      <div 
        className="absolute inset-0 opacity-10" 
        style={{ 
          backgroundImage: `linear-gradient(to right, #22c55e 1px, transparent 1px), linear-gradient(to bottom, #22c55e 1px, transparent 1px)`,
          backgroundSize: '40px 40px' 
        }} 
      />
      
      {/* Scanning Line */}
      <motion.div 
        className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent z-10 pointer-events-none"
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
      />

      <div className="container mx-auto px-4 relative z-20 text-center">
        <motion.div 
          className="mb-16"
          initial="initial"
          animate="animate"
          variants={fadeIn}
        >
          <div className="mb-8 flex justify-center">
            <motion.div 
              whileTap={{ rotate: 360 }}
              transition={{ duration: 0.8, ease: "circInOut" }}
              className="w-32 h-32 rounded-3xl overflow-hidden border-2 border-primary/40 shadow-[0_0_30px_rgba(34,197,94,0.2)] cursor-pointer"
            >
              <img 
                src="https://cdn.discordapp.com/attachments/1422490960167702553/1494973768865546290/IMG_20251101_041022_375.webp?ex=69e48e51&is=69e33cd1&hm=318b6ac86946ffea267d7c524807ffa8ac6ee089dbeefce5e126c5f1ec5ab178&" 
                alt="HY Academy Logo"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
              />
            </motion.div>
          </div>
          <div className="inline-block mb-4 px-4 py-1.5 rounded-sm bg-primary/10 border-l-4 border-primary text-primary text-[10px] font-mono tracking-[0.4em] uppercase">
            Network Protocol: Active // Hub Verified
          </div>
          <h1 className="text-4xl md:text-7xl font-black uppercase tracking-tighter mb-4 text-white">
            بوابة <span className="text-primary italic">التواصل الاجتماعي</span>
          </h1>
          <p className="text-muted-foreground text-[10px] font-mono tracking-[0.5em] uppercase italic opacity-40">
            [ SOCIAL CONNECT INTERFACE : SECURE_ACCESS_GRANTED ]
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {[
            { name: "TikTok", url: "https://www.tiktok.com/@c_hamzawy", icon: Video, color: "text-[#ff0050]", label: "@c_hamzawy", id: "TK-01" },
            { name: "Instagram", url: "https://www.instagram.com/trainer_hamzawy", icon: Instagram, color: "text-[#E1306C]", label: "@trainer_hamzawy", id: "IG-02" },
            { name: "Telegram", url: "https://t.me/hy_academy", icon: Send, color: "text-[#0088cc]", label: "HY Academy", id: "TG-03" },
            { name: "Twitter / X", url: "https://x.com/c_hamzawy", icon: Twitter, color: "text-white", label: "@c_hamzawy", id: "XW-04" }
          ].map((social, idx) => (
            <motion.a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className="group relative p-8 bg-zinc-900/60 border border-white/5 hover:border-primary/40 transition-all duration-300 overflow-hidden"
            >
              {/* HUD Corners */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-primary/30 group-hover:border-primary transition-colors" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary/30 group-hover:border-primary transition-colors" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-primary/30 group-hover:border-primary transition-colors" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-primary/30 group-hover:border-primary transition-colors" />

              <div className="flex justify-between items-start mb-12">
                <div className={`w-16 h-16 rounded-sm bg-black border border-white/10 flex items-center justify-center group-hover:border-primary/30 transition-colors ${social.color}`}>
                  <social.icon className="w-8 h-8" />
                </div>
                <span className="text-[10px] font-mono text-primary/20 group-hover:text-primary/80 transition-colors uppercase">
                  {social.id}
                </span>
              </div>

              <div className="text-right">
                <h3 className="text-2xl font-black uppercase tracking-tight text-white group-hover:text-primary transition-colors mb-2">
                  {social.name}
                </h3>
                <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-[0.2em] opacity-60 group-hover:opacity-100 transition-opacity">
                  {social.label}
                </p>
              </div>

              {/* Loading Bar Effect */}
              <div className="mt-8 h-[2px] w-full bg-white/5 relative overflow-hidden">
                <motion.div 
                  className="absolute inset-0 bg-primary"
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
              </div>
            </motion.a>
          ))}
        </div>

        <motion.div 
          className="mt-20 p-8 border border-primary/10 bg-primary/5 rounded-sm max-w-2xl mx-auto italic text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-sm">
            نظام تواصل مشفر وفوري مع الأكاديمية. يرجى اختيار المنصة المناسبة لطلب الدعم أو المتابعة.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
