import { useState, useRef, useEffect } from "react";
import { useAiChat } from "@/hooks/use-ai";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, Bot, Copy, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function CopyButton({ content }: { content: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  if (!content) return null;

  return (
    <button 
      onClick={handleCopy}
      className="p-1 hover:bg-white/10 rounded-md transition-colors text-muted-foreground hover:text-primary ml-2 self-end mb-1"
      title="نسخ النص"
    >
      {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
    </button>
  );
}

export function AiChatWidget() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: "مرحباً! أنا مستشارك الذكي في " + "HY Academy" + ". كيف يمكنني مساعدتك في تطوير مهارتك أو الاستفسار عن خدماتنا وأسعارنا؟" }
  ]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const { sendMessageStream, isPending } = useAiChat();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMsg }, { role: 'ai', content: "" }]);

    sendMessageStream(
      userMsg,
      (chunk) => {
        setMessages(prev => {
          const newMessages = [...prev];
          const lastIndex = newMessages.length - 1;
          if (newMessages[lastIndex].role === 'ai') {
            newMessages[lastIndex] = { 
              ...newMessages[lastIndex], 
              content: newMessages[lastIndex].content + chunk 
            };
          }
          return newMessages;
        });
      },
      () => {},
      () => {
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { 
            role: 'ai', 
            content: "عذراً، حدث خطأ. يرجى المحاولة لاحقاً." 
          };
          return newMessages;
        });
      }
    );
  };

  return (
    <div className="bg-card border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[400px]">
      <div className="flex items-center space-x-4 p-4 border-b border-white/5 bg-white/5">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent to-purple-500 flex items-center justify-center">
          <Bot size={16} className="text-white" />
        </div>
        <div>
          <div className="font-bold text-sm">PUBG Specialist</div>
          <div className="text-[10px] text-muted-foreground flex items-center">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1 animate-pulse" /> متصل - Gemini 3 Flash
          </div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth text-sm scrollbar-hide"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-start ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`rounded-2xl p-3 max-w-[85%] ${msg.role === 'ai' ? 'bg-white/5 text-foreground rounded-tl-none' : 'bg-accent text-white rounded-tr-none'}`}>
                {msg.role === 'ai' && msg.content === "" && isPending && index === messages.length - 1 ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                    <span className="text-xs text-muted-foreground italic">جاري التفكير...</span>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
              {msg.role === 'ai' && msg.content !== "" && (
                <CopyButton content={msg.content} />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-3 border-t border-white/5">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اسألني أي شيء..."
            className="h-10 bg-white/5 border-white/10 rounded-xl text-xs"
          />
          <Button 
            type="submit" 
            disabled={isPending || !input.trim()}
            size="icon"
            className="h-10 w-10 rounded-xl bg-accent hover:bg-accent/90 shrink-0"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
