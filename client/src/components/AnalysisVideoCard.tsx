import React, { useState } from "react";
import { Play, CheckSquare, Square, Film, Award, Clock, User, Heart, Sparkles, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

interface Exercise {
  id: string;
  task: string;
  completed: boolean;
}

interface AnalysisVideoCardProps {
  tabId: string;
  title: string;
  duration: string;
  mentor: string;
  embedUrl: string;
  description: string;
  takeaways: string[];
  initialExercises: string[];
}

export default function AnalysisVideoCard({
  tabId,
  title,
  duration,
  mentor,
  embedUrl,
  description,
  takeaways,
  initialExercises
}: AnalysisVideoCardProps) {
  const [exercises, setExercises] = useState<Exercise[]>(
    initialExercises.map((task, i) => ({
      id: `${tabId}-ex-${i}`,
      task,
      completed: false
    }))
  );
  
  const [likes, setLikes] = useState(148);
  const [hasLiked, setHasLiked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const toggleExercise = (id: string) => {
    setExercises(prev =>
      prev.map(ex => (ex.id === id ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  const completedCount = exercises.filter(ex => ex.completed).length;
  const progressPercent = exercises.length > 0 ? (completedCount / exercises.length) * 100 : 0;

  const handleLike = () => {
    if (hasLiked) {
      setLikes(prev => prev - 1);
      setHasLiked(false);
    } else {
      setLikes(prev => prev + 1);
      setHasLiked(true);
    }
  };

  return (
    <div className="bg-zinc-950/80 border border-white/5 rounded-[32px] overflow-hidden shadow-2xl relative group hover:border-primary/20 transition-all duration-300 text-right mt-8" dir="rtl">
      {/* HUD Header Accent */}
      <div className="h-1 bg-gradient-to-r from-primary/10 via-primary/50 to-accent/15" />

      <div className="p-6 md:p-8 space-y-6">
        {/* Title Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Film className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-primary uppercase tracking-widest block">
                LECTURE SUB-SYSTEM // MULTIMEIDA LESSON
              </span>
              <h4 className="text-xl font-black text-white italic mt-0.5">
                {title}
              </h4>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-xs font-medium text-gray-300">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span>{duration}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-xs font-medium text-gray-300">
              <User className="w-3.5 h-3.5 text-accent" />
              <span>{mentor}</span>
            </div>
          </div>
        </div>

        {/* Video Player Display Container */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/10 bg-black group-hover:border-primary/20 transition-all shadow-[0_15px_30px_rgba(0,0,0,0.5)]">
          {!isPlaying ? (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-cover bg-center cursor-pointer"
                 style={{ backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.92), rgba(0,0,0,0.4)), url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=720')` }}
                 onClick={() => setIsPlaying(true)}
            >
              <div className="w-20 h-20 rounded-full bg-primary text-black flex items-center justify-center shadow-lg shadow-primary/20 hover:scale-110 active:scale-95 transition-all duration-300 border-4 border-black/40">
                <Play className="w-8 h-8 fill-black translate-x-0.5" />
              </div>
              <p className="text-white font-black italic tracking-widest text-lg mt-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                تشغيل المحاضرة التكتيكية [PLAY LESSON]
              </p>
              <p className="text-xs text-zinc-400 mt-1 uppercase tracking-widest font-mono">
                HY academy - secret tactics files
              </p>
            </div>
          ) : (
            <iframe
              className="w-full h-full border-0 absolute inset-0"
              src={`${embedUrl}?autoplay=1&mute=0`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}
        </div>

        {/* Lesson Description & Takeaways */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h5 className="text-xs font-black uppercase tracking-wider text-gray-505 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" /> نبذة حول المحاضرة والتحليل:
              </h5>
              <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                {description}
              </p>
            </div>

            <div className="space-y-2">
              <h5 className="text-xs font-black uppercase tracking-wider text-primary">
                📋 النقاط التكتيكية المستفادة والتحليل:
              </h5>
              <ul className="text-xs text-zinc-350 space-y-2 font-medium">
                {takeaways.map((point, index) => (
                  <li key={index} className="flex items-start gap-2 bg-white/[0.02] border border-white/5 p-2.5 rounded-xl">
                    <span className="text-primary font-bold text-xs mt-0.5 min-w-[20px] text-center">
                      {index + 1}.
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Student Practice Exercises Box */}
          <div className="lg:col-span-5 bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-black text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-accent animate-pulse" /> واجبات التدريب الميداني:
              </h5>
              <span className="text-[10px] font-mono text-zinc-500">
                {completedCount}/{exercises.length} مكتمل
              </span>
            </div>

            <p className="text-[10px] text-zinc-500 leading-relaxed font-mono">
              قم بتنفيذ هذه المهام داخل المعركة بعد مشاهدة الدرس لتطبيق التحليل عملياً وضمان تثبيت الفائدة والمهارة.
            </p>

            {/* Progress bar */}
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: `${progressPercent}%` }} 
              />
            </div>

            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {exercises.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => toggleExercise(ex.id)}
                  className="w-full text-right p-2.5 rounded-xl bg-black/40 border border-white/5 hover:border-white/10 flex items-center justify-between text-xs transition-all cursor-pointer group/item"
                >
                  <span className={`flex-1 pl-3 font-medium transition-colors ${ex.completed ? "text-zinc-500 line-through" : "text-zinc-300 group-hover/item:text-white"}`}>
                    {ex.task}
                  </span>
                  <div>
                    {ex.completed ? (
                      <CheckSquare className="w-4 h-4 text-primary min-w-[16px]" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-650 group-hover/item:text-primary min-w-[16px]" />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Like and Engagement */}
            <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-1">
              <div className="flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[9px] text-zinc-500">منظومة أكاديمية HY</span>
              </div>
              <button 
                onClick={handleLike}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  hasLiked 
                    ? "bg-red-500/10 text-red-500 border border-red-500/20" 
                    : "bg-white/5 border border-white/5 text-gray-400 hover:text-white"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${hasLiked ? "fill-red-500" : ""}`} />
                <span>{likes}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
