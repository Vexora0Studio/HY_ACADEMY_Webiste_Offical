import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { motion } from "framer-motion";
import { 
  Video, 
  ShieldCheck,
  Star
} from "lucide-react";
import { EditAssistant } from "@/components/EditAssistant";

export default function EditPanel() {
  const { user } = useAuth();
  const FARES_EMAIL = "Fares.admin@gmail.com";

  if (!user || user.email !== FARES_EMAIL) {
    return <Redirect href="/" />;
  }

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white bg-gradient-mesh relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      
      <div className="container mx-auto px-4 relative z-10">
        <header className="mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500/20 border border-purple-500/30 rounded-2xl">
                <Video className="w-8 h-8 text-purple-400" />
              </div>
              <div>
                <h1 className="text-4xl font-black italic uppercase tracking-tighter">لوحة Edit</h1>
                <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-widest mt-1">
                  <ShieldCheck size={14} /> وصول المبدع: {user.email}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
              <Star className="text-yellow-500 w-4 h-4 fill-yellow-500" />
              <span className="text-[10px] font-black uppercase tracking-widest">Premium Editor Access</span>
            </div>
          </motion.div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <EditAssistant />
        </motion.div>
      </div>
    </div>
  );
}
