import { useState, useRef, useEffect } from "react";
import { useAiChat } from "@/hooks/use-ai";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, Bot, User, Mic, MicOff, Volume2, VolumeX, Settings, MessageSquare, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useNotificationsPush } from "@/hooks/use-notifications-push";

export default function AiAssistant() {
  const [, setLocation] = useLocation();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: "مرحباً بك في الأكاديمية! أنا مستشارك الذكي المتخصص. هل تريد نصائح إستراتيجية للفوز، أم تود الاستفسار عن خدمات المونتاج وتطوير الويب وباقات التدريب المتاحة؟" }
  ]);
  
  const { permission, requestPermission, notifyAssistantReply } = useNotificationsPush();
  
  // Voice State
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isAutoSpeak, setIsAutoSpeak] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastHeard, setLastHeard] = useState("");
  const recognitionRef = useRef<any>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const { sendMessageStream, isPending } = useAiChat();

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition && !recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'ar-SA';

      recognition.onresult = (event: any) => {
        let interimTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            const transcript = event.results[i][0].transcript.toLowerCase();
            setLastHeard(transcript);
            console.log("Final Transcript:", transcript);

            const wakeWords = ["coach ai", "كوتش اي", "كوتش", "يا كوتش", "باشا", "يا بطل"];
            const matchedWakeWord = wakeWords.find(word => transcript.includes(word));

            if (matchedWakeWord) {
              const cleanTranscript = transcript.split(matchedWakeWord)[1]?.trim();
              if (cleanTranscript.length > 2) {
                handleVoiceCommand(cleanTranscript);
              } else {
                setIsListening(true);
                speak("نعم يا بطل، أنا أسمعك. ما هو طلبك؟");
              }
            } 
            else if (isListening) {
              handleVoiceCommand(transcript);
            }
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'aborted') return;
        console.error("Speech recognition error", event.error);
        if (event.error === 'not-allowed') {
          setIsVoiceEnabled(false);
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        if (isVoiceEnabled) {
          try {
            recognition.start();
          } catch (e) {}
        }
      };

      recognitionRef.current = recognition;
    }
  }, [isVoiceEnabled, isListening]);

  useEffect(() => {
    if (recognitionRef.current) {
      if (isVoiceEnabled) {
        try {
          recognitionRef.current.start();
        } catch (e) {}
      } else {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    }
  }, [isVoiceEnabled]);

  const handleVoiceCommand = (transcript: string) => {
    setIsListening(false);
    console.log("Executing Command:", transcript);

    // Navigation Commands - Fuzzy Matching
    const navCommands = [
      { keywords: ["رئيسية", "رئيسيه", "home", "بدايه", "بداية"], path: "/", msg: "جاري العودة للرئيسية." },
      { keywords: ["خدمات", "services", "متجر"], path: "/services", msg: "جاري عرض الخدمات المتاحة." },
      { keywords: ["تدريب", "أسعار", "اسعار", "pricing", "خطط", "اشتراك", "esport", "mixed"], path: "/pricing", msg: "جاري الانتقال إلى بوابة التدريب والخطط التكتيكية." },
      { keywords: ["مونتاج", "فيديو", "montage", "استوديو", "تعديل"], path: "/montage", msg: "جاري الانتقال إلى استوديو المونتاج." },
      { keywords: ["تواصل", "سوشيال", "social", "انستجرام", "يوتيوب", "تيك توك"], path: "/social", msg: "جاري عرض حسابات التواصل الاجتماعي." },
      { keywords: ["اتصال", "اتصل", "contact", "دعم", "فني"], path: "/contact", msg: "جاري الانتقال لصفحة الاتصال بـنا." },
      { keywords: ["اقتراحات", "اقتراج", "suggestions", "رأي"], path: "/suggestions", msg: "جاري الانتقال إلى قسم الاقتراحات." },
      { keywords: ["مساعد", "ذكاء", "ai assistant", "بوت", "دردشة"], path: "/ai-assistant", msg: "جاري فتح المساعد الذكي." },
      { keywords: ["تحليل", "analysis", "تاكتيك", "تكتيك", "تحليلي"], path: "/analysis", msg: "جاري فتح مركز التحليل التكتيكي." },
      { keywords: ["ملفات", "files", "تحميل", "تنزيل"], path: "/files", msg: "جاري عرض قسم الملفات والتحميلات." }
    ];

    for (const cmd of navCommands) {
      if (cmd.keywords.some(k => transcript.includes(k))) {
        speak(cmd.msg);
        setTimeout(() => setLocation(cmd.path), 1200);
        return;
      }
    }

    // Chat Command fallback
    handleSubmit(undefined, transcript);
  };

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (isAutoSpeak && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'ai' && lastMsg.content && !isPending) {
        speak(lastMsg.content);
      }
    }
  }, [messages, isPending, isAutoSpeak]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const suggestions = [
    "أفضل إعدادات الحساسية",
    "إستراتيجيات الفوز في بوشينكي",
    "كيف أطور مهارة القنص؟",
    "أفضل تشكيلة أسلحة للمواجهات القريبة"
  ];

  const handleSubmit = (e?: React.FormEvent, customInput?: string) => {
    if (e) e.preventDefault();
    const messageToSend = customInput || input;
    if (!messageToSend.trim() || isPending) return;

    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: messageToSend }, { role: 'ai', content: "" }]);

    sendMessageStream(
      messageToSend,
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
      (finalText) => {
        // Final text already in state
        notifyAssistantReply(finalText);
      },
      () => {
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { 
            role: 'ai', 
            content: "عذراً، حدث خطأ أثناء الاتصال. حاول مرة أخرى." 
          };
          return newMessages;
        });
      }
    );
  };

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white relative overflow-hidden">
      {/* Tactical Background Elements */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-primary/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[800px] h-[800px] bg-accent/5 blur-[150px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
      </div>

      <div className="container mx-auto px-4 max-w-5xl relative z-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Sidebar / Info */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full lg:w-1/3 space-y-6"
          >
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-[32px] blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-zinc-900 border border-white/10 p-8 rounded-[32px] overflow-hidden">
                <div className="absolute top-4 right-4 animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_rgba(34,197,94,1)]" />
                </div>
                <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 border border-primary/30 rotate-3">
                  <Bot className="w-8 h-8 text-primary shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                </div>
                <h1 className="text-3xl font-black italic tracking-tighter uppercase mb-4 leading-none">
                  AI <span className="text-primary">COACH</span>
                </h1>
                <p className="text-gray-400 text-sm leading-relaxed mb-6 font-medium">
                  مرحبًا بك في النظام التحليلي المتطور. بصفتي خبير أكاديمية <span className="text-white">HY</span>، سأقوم بتحليل استفساراتك وتقديم أفضل الاستراتيجيات القتالية.
                </p>
                <div className="space-y-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2">
                          <Settings size={14} className="text-gray-500" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">إعدادات الصوت</span>
                       </div>
                       <div className={`w-2 h-2 rounded-full ${isVoiceEnabled ? 'bg-primary' : 'bg-red-500'} animate-pulse`} />
                    </div>

                    <div className="flex flex-col gap-3">
                      <button 
                        onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isVoiceEnabled ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-white/5 border-white/10 text-gray-400'}`}
                      >
                         <div className="flex items-center gap-2">
                           {isVoiceEnabled ? <Mic size={16} /> : <MicOff size={16} />}
                           <span className="text-xs font-bold">تفعيل الاستماع (Coach AI)</span>
                         </div>
                         <div className={`w-8 h-4 rounded-full relative transition-colors ${isVoiceEnabled ? 'bg-primary' : 'bg-gray-700'}`}>
                           <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isVoiceEnabled ? 'right-0.5' : 'left-0.5'}`} />
                         </div>
                      </button>

                      <button 
                        onClick={() => setIsAutoSpeak(!isAutoSpeak)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isAutoSpeak ? 'bg-accent/10 border-accent/30 text-accent' : 'bg-white/5 border-white/10 text-gray-400'}`}
                      >
                         <div className="flex items-center gap-2">
                           {isAutoSpeak ? <Volume2 size={16} /> : <VolumeX size={16} />}
                           <span className="text-xs font-bold">الرد الصوتي المباشر</span>
                         </div>
                         <div className={`w-8 h-4 rounded-full relative transition-colors ${isAutoSpeak ? 'bg-accent' : 'bg-gray-700'}`}>
                           <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isAutoSpeak ? 'right-0.5' : 'left-0.5'}`} />
                         </div>
                      </button>
                    </div>

                    <p className="text-[9px] text-gray-500 font-medium leading-tight text-right" dir="rtl">
                      * قل "Coach AI" متبوعاً بسؤالك لتفعيل الذكاء الاصطناعي صوتياً. مثال: "Coach AI شغل قسم الاقتراحات".
                    </p>

                    {lastHeard && (
                       <div className="pt-2 border-t border-white/5">
                          <div className="flex items-center justify-between text-[8px] font-mono text-primary/60 uppercase">
                             <span>Last Heard</span>
                             <span className="flex gap-0.5">
                                <span className="w-0.5 h-0.5 bg-primary rounded-full animate-ping" />
                                <span className="w-0.5 h-0.5 bg-primary rounded-full animate-ping delay-75" />
                             </span>
                          </div>
                          <p className="text-[10px] text-gray-400 italic truncate mt-1">"{lastHeard}"</p>
                       </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono text-gray-500 bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="w-2 h-2 rounded-full bg-primary/40" />
                    STATUS: {isVoiceEnabled ? 'VOICE_READY' : 'OPERATIONAL'}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono text-gray-500 bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="w-2 h-2 rounded-full bg-accent/40" />
                    MODEL: GEMINI 3 FLASH
                  </div>

                  {/* Push Notifications Settings */}
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2">
                          <Bell size={14} className="text-primary animate-pulse" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">تنبيهات المتصفح</span>
                       </div>
                       <div className={`w-2 h-2 rounded-full ${permission === 'granted' ? 'bg-primary animate-ping' : 'bg-red-500'}`} />
                    </div>
                    
                    <p className="text-[10px] text-gray-400 font-medium leading-relaxed" dir="rtl">
                      احصل على إشعارات فورية على شاشتك عند استلام ردود ذكية من الكوتش أو اقتراب مواعيد مهامك التدريبية.
                    </p>

                    {permission === "default" && (
                      <Button 
                        size="sm" 
                        onClick={requestPermission}
                        className="w-full bg-primary text-black font-bold text-xs rounded-xl h-9 hover:bg-primary/95 transition-all cursor-pointer"
                      >
                        تفعيل التنبيهات 🔔
                      </Button>
                    )}

                    {permission === "granted" && (
                      <div className="text-[10px] text-primary font-bold text-center bg-primary/5 border border-primary/20 py-1.5 px-3 rounded-xl">
                        ✓ التنبيهات نشطة ومفعّلة بنجاح
                      </div>
                    )}

                    {permission === "denied" && (
                      <div className="text-[10px] text-red-400 font-bold text-center bg-red-500/5 border border-red-500/20 py-1.5 px-3 rounded-xl leading-relaxed">
                        ⚠️ التنبيهات محجوبة (يرجى تفعيلها من إعدادات القفل بمتصفحك)
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Suggestions Cards */}
            <div className="grid grid-cols-1 gap-3">
              <h2 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2 px-4">اقتراحات سريعة</h2>
              {suggestions.map((s, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => handleSubmit(undefined, s)}
                  className="group relative flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl text-start hover:border-primary/50 hover:bg-white/[0.07] transition-all"
                >
                  <span className="text-sm font-bold text-gray-300 group-hover:text-white">{s}</span>
                  <div className="p-1 rounded-lg bg-white/5 text-gray-500 group-hover:text-primary transition-colors">
                    <Send size={14} />
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Main Chat Area */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full lg:w-2/3 flex flex-col h-[750px] relative"
          >
            {/* HUD Indicators */}
            <div className="absolute -top-4 -right-4 w-24 h-24 border-t-2 border-r-2 border-primary/20 rounded-tr-3xl pointer-events-none" />
            <div className="absolute -bottom-4 -left-4 w-24 h-24 border-b-2 border-l-2 border-primary/20 rounded-bl-3xl pointer-events-none" />

            <div className="flex-1 bg-zinc-900/60 backdrop-blur-2xl border border-white/10 rounded-[40px] shadow-3xl flex flex-col overflow-hidden relative">
              {/* Scanline Effect */}
              <div className="absolute inset-0 bg-scanlines opacity-[0.03] pointer-events-none" />
              
              {/* Chat Header */}
              <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                  <span className="text-xs font-black uppercase tracking-widest text-gray-400">Battle Intelligence HUD</span>
                </div>
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-white/20 rounded-full" />
                  <div className="w-1 h-3 bg-primary/40 rounded-full" />
                  <div className="w-1 h-2 bg-white/20 rounded-full" />
                </div>
              </div>

              {/* Message Feed */}
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth scrollbar-hide relative z-10"
              >
                <AnimatePresence initial={false}>
                  {messages.map((msg, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: msg.role === 'ai' ? -20 : 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div className={`flex items-center gap-2 mb-2 px-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                         <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                           {msg.role === 'ai' ? 'COACH_BOT_01' : 'PLAYER_USER'}
                         </span>
                         <div className={`w-1.5 h-1.5 rounded-full ${msg.role === 'ai' ? 'bg-primary' : 'bg-white/40'}`} />
                      </div>

                      <div className={`group relative p-6 rounded-[24px] max-w-[90%] transition-all duration-300 ${
                        msg.role === 'ai' 
                          ? 'bg-white/[0.04] text-gray-200 rounded-tl-none border border-white/5 hover:border-primary/20' 
                          : 'bg-primary text-black font-bold rounded-tr-none shadow-[0_10px_30px_rgba(34,197,94,0.2)]'
                      }`}>
                        {msg.role === 'ai' && (
                          <div className="absolute -left-10 top-0 w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <Bot size={14} className="text-primary" />
                          </div>
                        )}
                        <p className="text-base md:text-lg leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                          {msg.role === 'ai' && msg.content === "" && (
                             <span className="inline-block w-2 h-5 bg-primary/40 animate-pulse ml-1 align-middle" />
                          )}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                  {isPending && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-start"
                    >
                      <div className="flex items-center gap-3">
                         <Loader2 className="w-5 h-5 animate-spin text-primary" />
                         <span className="text-xs font-mono text-gray-500 animate-pulse uppercase tracking-widest">تحليل المعطيات...</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Chat Input Area */}
              <div className="p-8 bg-white/[0.02] border-t border-white/5 backdrop-blur-3xl">
                <form onSubmit={(e) => handleSubmit(e)} className="relative flex items-center">
                  <div className="absolute left-6 text-primary flex items-center gap-2 pointer-events-none">
                     <span className="text-[10px] font-black uppercase tracking-tighter opacity-50">CMD {'>'} </span>
                  </div>
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="أدخل رسالتك التكتيكية هنا..."
                    className="w-full h-16 bg-white/[0.04] border border-white/10 pl-16 pr-20 rounded-2xl focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all text-lg placeholder:text-gray-600 outline-none"
                  />
                  <div className="absolute right-3 flex items-center gap-2">
                    <Button 
                      type="button"
                      onClick={() => {
                        if (isListening) return;
                        setIsListening(true);
                        
                        // If persistent recognition is on, we don't need a new one
                        if (!isVoiceEnabled) {
                          const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                          if (SpeechRecognition) {
                            const recognition = new SpeechRecognition();
                            recognition.lang = 'ar-SA';
                            recognition.onresult = (e: any) => {
                              handleVoiceCommand(e.results[0][0].transcript);
                            };
                            recognition.onend = () => setIsListening(false);
                            recognition.start();
                          }
                        } else {
                          // Already listening in background, just play a sound or visual hint
                          speak("تفضل، أنا أسمعك.");
                          // It will be caught by the persistent recognition's onresult
                        }
                      }}
                      className={`h-10 w-10 rounded-xl transition-all ${isListening ? 'bg-red-500 animate-pulse' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                    >
                      <MessageSquare size={18} />
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isPending || !input.trim()}
                      className="h-10 w-12 rounded-xl bg-primary hover:bg-primary/90 text-black shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                    >
                      {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </Button>
                  </div>
                </form>
                <div className="mt-4 flex items-center justify-between text-[10px] font-mono text-gray-600 uppercase tracking-widest">
                   <span>Encrypted Connection Enabled</span>
                   <span className="animate-pulse">● System Live</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
