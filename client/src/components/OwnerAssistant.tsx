import { useState, useRef, useEffect } from "react";
import { useAiChat } from "@/hooks/use-ai";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Binary, 
  Shield, 
  Database, 
  Copy, 
  Volume2, 
  Plus, 
  Loader2,
  Send,
  MessageSquare,
  Sparkles,
  Award,
  Image as ImageIcon,
  X,
  Camera,
  Trash2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import { useToast } from "@/hooks/use-toast";

type Protocol = "expert" | "debug" | "security";

export function OwnerAssistant() {
  const [protocol, setProtocol] = useState<Protocol>("expert");
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string, image?: string }[]>([
    { role: 'ai', content: "أهلاً بك يا كوتش حمزاوي. أنا خبير ببجي الذكي، جاهز لتحليل التحركات، الاستراتيجيات، أو حتى حل المشاكل التقنية. ماذا لدينا اليوم؟" }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const getSystemInstruction = () => {
    if (protocol === "expert") {
      return `أنت الآن "خبير ببجي الذكي" المخصص للكوتش حمزاوي. 
أنت تمتلك خبرة هائلة في:
1. تحليل لقطات اللعب (الصور والفيديوهات) وتحديد نقاط الضعف والقوة.
2. وضع استراتيجيات تكتيكية للمنافسات والبطولات.
3. تقديم نصائح تدريبية متقدمة لتطوير المهارات الفردية والجماعية.
4. دمج التحليل التقني بأسلوب لعب محترف.
تحدث بلهجة احترافية، حماسية، ومباشرة.`;
    }
    if (protocol === "debug") {
      return `أنت الآن في وضع "HY DEBUG ENGINE". مهمتك هي مساعدة المالك (حمزاوي) في تحليل الأخطاء البرمجية، تحسين الأداء، ومراجعة الكود. كن تقنياً جداً ودقيقاً في إجاباتك.`;
    }
    return `أنت الآن في وضع "HY SECURITY GUARD". مهمتك هي مساعدة المالك (حمزاوي) في تأمين النظام، اكتشاف الثغرات، وتقديم نصائح حول الحماية المتقدمة. ركز على معايير الأمان Zero Trust و OWASP.`;
  };

  const { sendMessageStream, isPending } = useAiChat({ systemInstruction: getSystemInstruction() });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "الملف كبير جداً",
          description: "يرجى اختيار صورة أقل من 5 ميجابايت.",
          variant: "destructive"
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !selectedImage) || isPending) return;

    const userMessage = input.trim();
    const currentImage = selectedImage;

    setInput("");
    setSelectedImage(null);
    setMessages(prev => [...prev, { role: 'user', content: userMessage, image: currentImage || undefined }, { role: 'ai', content: "" }]);

    let imageDataObj;
    if (currentImage) {
      const base64Data = currentImage.split(',')[1];
      const mimeType = currentImage.split(',')[0].split(':')[1].split(';')[0];
      imageDataObj = { data: base64Data, mimeType };
    }

    sendMessageStream(
      userMessage,
      (chunk) => {
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content += chunk;
          return newMessages;
        });
      },
      () => {},
      (error) => {
        toast({
          title: "خطأ في المعالجة",
          description: error.message,
          variant: "destructive"
        });
      },
      imageDataObj
    );
  };

  return (
    <div className="flex flex-col h-[600px] bg-zinc-900/40 backdrop-blur-3xl border border-white/5 rounded-3xl overflow-hidden">
      <div className="p-6 border-b border-white/5 bg-white/5 flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 shrink-0">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border relative ${
            protocol === 'expert' ? 'bg-primary/10 border-primary/20' :
            protocol === 'debug' ? 'bg-blue-500/10 border-blue-500/20' :
            'bg-red-500/10 border-red-500/20'
          }`}>
            {protocol === 'expert' && <Award className="w-6 h-6 text-primary" />}
            {protocol === 'debug' && <Binary className="w-6 h-6 text-blue-500" />}
            {protocol === 'security' && <Shield className="w-6 h-6 text-red-500" />}
            <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping opacity-75 ${
              protocol === 'expert' ? 'bg-primary' :
              protocol === 'debug' ? 'bg-blue-500' : 'bg-red-500'
            }`} />
            <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
              protocol === 'expert' ? 'bg-primary' :
              protocol === 'debug' ? 'bg-blue-500' : 'bg-red-500'
            }`} />
          </div>
          <div>
            <h3 className={`text-lg font-black italic uppercase leading-none ${
              protocol === 'expert' ? 'text-primary' :
              protocol === 'debug' ? 'text-blue-500' : 'text-red-500'
            }`}>
              {protocol === 'expert' ? 'Smart PUBG Expert' : 
               protocol === 'debug' ? 'HY DEBUG ENGINE' : 'HY SECURITY GUARD'}
            </h3>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-1">
              PROTOCOL: {protocol.toUpperCase()}_V2.0
            </p>
          </div>
        </div>

        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 overflow-x-auto">
          {[
            { id: 'expert', label: 'خبير ببجي', icon: Award, color: 'text-primary' },
            { id: 'debug', label: 'الأخطاء', icon: Binary, color: 'text-blue-500' },
            { id: 'security', label: 'الحماية', icon: Shield, color: 'text-red-500' },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setProtocol(p.id as Protocol);
                setMessages([{ 
                  role: 'ai', 
                  content: p.id === 'expert' ? "أهلاً بك يا كوتش حمزاوي. أنا خبير ببجي الذكي، جاهز لتحليل التحركات، الاستراتيجيات، أو حتى حل المشاكل التقنية. ماذا لدينا اليوم؟" :
                           p.id === 'debug' ? "نظام معالجة الأخطاء جاهز يا سيد حمزاوي. أرسل الكود أو وصف المشكلة التقنية." :
                           "درع الحماية مفعل بالكامل. كيف يمكنني تأمين النظام لك اليوم؟"
                }]);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black italic whitespace-nowrap transition-all ${
                protocol === p.id 
                ? 'bg-white/10 text-white shadow-inner' 
                : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <p.icon className={`w-3 h-3 ${protocol === p.id ? p.color : ''}`} />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[90%] md:max-w-[80%] rounded-3xl p-5 relative group ${
                msg.role === 'ai' 
                  ? 'bg-zinc-800/80 border border-white/5 rounded-tl-none' 
                  : 'bg-primary text-black font-black rounded-tr-none shadow-lg shadow-primary/20'
              }`}>
                {msg.role === 'ai' && msg.content && (
                  <div className="absolute -top-3 -left-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(msg.content);
                        toast({ title: "تم النسخ", description: "تم نسخ النص إلى الحافظة" });
                      }}
                      className="bg-zinc-700 p-2 rounded-full hover:bg-zinc-600 shadow-xl"
                    >
                      <Copy size={12} className="text-white" />
                    </button>
                  </div>
                )}
                
                {msg.image && (
                  <div className="mb-3 rounded-xl overflow-hidden border border-white/10 max-w-[300px]">
                    <img src={msg.image} alt="Uploaded content" className="w-full h-auto" />
                  </div>
                )}

                <div className="prose prose-invert prose-sm max-w-none">
                  {msg.role === 'ai' && msg.content === "" && isPending && index === messages.length - 1 ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-3 h-3 animate-spin text-primary" />
                      <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-widest">Processing Expert AI...</span>
                    </div>
                  ) : (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-6 bg-zinc-900/60 border-t border-white/5 space-y-4">
        <AnimatePresence>
          {selectedImage && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-32 h-32 rounded-2xl overflow-hidden border-2 border-primary/50 group"
            >
              <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-2 right-2 bg-red-500 p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="flex gap-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          <Button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 text-gray-400 hover:text-white"
          >
            <ImageIcon size={20} />
          </Button>

          <div className="flex-1 relative">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="تبادل الخبرات مع الخبير الذكي..."
              className="h-12 bg-black/40 border-white/10 rounded-2xl pl-12 pr-12 focus:ring-primary text-xs"
            />
            <Database className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4 pointer-events-none" />
          </div>
          <Button 
            type="submit" 
            disabled={isPending || (!input.trim() && !selectedImage)}
            className={`h-12 w-12 rounded-2xl text-white ${
              protocol === 'expert' ? 'bg-primary text-black hover:bg-primary/90' :
              protocol === 'debug' ? 'bg-blue-600' : 'bg-red-600'
            }`}
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send size={20} />}
          </Button>
        </form>
      </div>
    </div>
  );
}
