import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Megaphone, Send, Loader2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";

export function BroadcastDialog() {
  const [open, setOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const { toast } = useToast();

  const { data: configStatus } = useQuery<{ emailActive: boolean }>({
    queryKey: ["/api/admin/config-status"],
  });

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;

    setIsSending(true);
    try {
      const res = await apiRequest("POST", "/api/admin/broadcast", { subject, body });
      const data = await res.json();
      
      toast({
        title: "تم الإرسال بنجاح",
        description: data.message,
      });
      setOpen(false);
      setSubject("");
      setBody("");
    } catch (error: any) {
      toast({
        title: "خطأ في الإرسال",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-black font-black italic rounded-2xl gap-2 h-12 px-6">
          <Megaphone size={18} /> إرسال تحديث للجميع
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-zinc-900 border border-white/10 text-white max-w-lg rounded-[2.5rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">إرسال بريد جماعي</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleBroadcast} className="space-y-6 mt-4">
          {!configStatus?.emailActive && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex gap-3 text-xs">
              <AlertCircle className="shrink-0" size={16} />
              <div className="space-y-1">
                <p className="font-bold">خدمة البريد غير مفعلة</p>
                <p className="opacity-70">يجب ضبط GMAIL_USER و GMAIL_APP_PASSWORD في إعدادات الموقع لتتمكن من الإرسال.</p>
              </div>
            </div>
          )}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">عنوان التحديث</label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثال: تحديثات جديدة في الأكاديمية"
              className="bg-white/5 border-white/10 h-12 rounded-xl focus:ring-primary"
              disabled={isSending}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">تفاصيل الرسالة</label>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="اكتب هنا تفاصيل التحديث الذي سيصل لجميع المسجلين..."
              className="bg-white/5 border-white/10 min-h-[150px] rounded-xl focus:ring-primary"
              disabled={isSending}
              required
            />
          </div>
          <Button 
            type="submit" 
            disabled={isSending || !configStatus?.emailActive}
            className="w-full bg-primary hover:bg-primary/90 text-black font-black italic h-14 rounded-2xl gap-2 disabled:opacity-50 disabled:grayscale"
          >
            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send size={18} />}
            {isSending ? "جاري الإرسال..." : "إرسال إلى جميع المسجلين"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
