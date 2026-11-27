import { useState, useRef, useEffect } from "react";
import { useAiChat } from "@/hooks/use-ai";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Video, 
  Film, 
  Layers, 
  Zap, 
  Copy, 
  Volume2, 
  Loader2,
  Send,
  Sparkles,
  Image as ImageIcon,
  X,
  Accessibility
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import { useToast } from "@/hooks/use-toast";

type Protocol = "montage" | "aftereffects" | "character_movement";

export function EditAssistant() {
  const [protocol, setProtocol] = useState<Protocol>("montage");
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string, image?: string }[]>([
    { role: 'ai', content: "أهلاً بك يا فارس. أنا مساعد المونتاج الذكي، جاهز لمساعدتك في أفكار الفيديو، تقنيات الأفتر إفكت، وتحسين جودة الإنتاج. ما هو مشروعك القادم؟" }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const getSystemInstruction = () => {
    if (protocol === "montage") {
      return `أنت الآن "خبير المونتاج الذكي" المخصص للمبدع فارس. 
أنت تمتلك خبرة هائلة في:
1. تقنيات قص وتحرير الفيديو (Cutting, Pacing, Storytelling).
2. اختيار الموسيقى وتصميم الصوت (Sound Design).
3. تلوين الفيديو (Color Grading).
4. ترشيحات لبرامج المونتاج وإضافاتها.
تحدث بأسلوب إبداعي، ملهم، وتقني في نفس الوقت.`;
    }
    if (protocol === "aftereffects") {
      return `أنت الآن "خبير After Effects" المخصص لفارس. 
مهمتك مساعدة فارس في:
1. الموشن جرافيكس والتحريك المتقدم.
2. المؤثرات البصرية (VFX).
3. استخدام التعبيرات (Expressions) والاسكريبتات.
4. تحسين زمن الرندر وجودة المخرجات.
كن دقيقاً جداً في شرح خطوات العمل داخل البرنامج.`;
    }
    return `أنت الآن "خبير تصميم حركات الشخصيات" (Character Movement Designer). 
مهمتك هي مساعدة فارس في ابتكار حركات إبداعية لشخصيات الألعاب (خاصة PUBG) في الفيديوهات:
1. تصميم "Emotes" وحركات تفاعلية جديدة ومبتكرة.
2. شرح فيزيائية الحركة (Weight, Anticipation, Overlapping action).
3. تقديم أفكار لتحريك الكاميرا مع حركة الشخصية لخلق "Cinematic look".
4. كيف تجعل حركة الشخصية متناغمة مع إيقاع الموسيقى.
كن مبتكراً جداً وقدم أفكاراً لم يسبق لها مثيل في عالم المونتاج.`;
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
            protocol === 'montage' ? 'bg-purple-500/10 border-purple-500/20' :
            'bg-orange-500/10 border-orange-500/20'
          }`}>
            {protocol === 'montage' && <Video className="w-6 h-6 text-purple-500" />}
            {protocol === 'aftereffects' && <Layers className="w-6 h-6 text-orange-500" />}
            <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping opacity-75 ${
              protocol === 'montage' ? 'bg-purple-500' : 'bg-orange-500'
            }`} />
          </div>
          <div>
            <h3 className={`text-lg font-black italic uppercase leading-none ${
              protocol === 'montage' ? 'text-purple-500' : 'text-orange-500'
            }`}>
              {protocol === 'montage' ? 'Montage Master' : 'After Effects Expert'}
            </h3>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-1">
              EDIT_PROTOCOL: {protocol.toUpperCase()}_V1.0
            </p>
          </div>
        </div>

        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 gap-1 overflow-x-auto max-w-full">
          {[
            { id: 'montage', label: 'مونتاج', icon: Film, color: 'text-purple-500' },
            { id: 'aftereffects', label: 'أفتر إفكت', icon: Zap, color: 'text-orange-500' },
            { id: 'character_movement', label: 'تصميم حركة', icon: Accessibility, color: 'text-blue-500' },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setProtocol(p.id as Protocol);
                setMessages([{ 
                  role: 'ai', 
                  content: p.id === 'montage' ? "أهلاً بك يا فارس. مساعد المونتاج جاهز، كيف يمكنني المساعدة في مشروعك اليوم؟" :
                           p.id === 'aftereffects' ? "أفتر إفكت جاهز للتنفيذ. أرسل استنفسارك حول التحريك أو المؤثرات." :
                           "أهلاً بك في معمل تصميم الحركات. كيف نصمم حركة أسطورية اليوم؟"
                }]);
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black italic transition-all shrink-0 ${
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
                      <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-widest">Processing Creative Idea...</span>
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
                className="absolute top-2 right-2 bg-red-500 p-1.5 rounded-full text-white"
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

          <div className="flex-1">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="تبادل الأفكار الإبداعية مع المساعد..."
              className="h-12 bg-black/40 border-white/10 rounded-2xl px-6 focus:ring-primary text-xs"
            />
          </div>
          <Button 
            type="submit" 
            disabled={isPending || (!input.trim() && !selectedImage)}
            className="h-12 w-12 rounded-2xl bg-primary text-black hover:bg-primary/90"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send size={20} />}
          </Button>
        </form>
      </div>
    </div>
  );
}
