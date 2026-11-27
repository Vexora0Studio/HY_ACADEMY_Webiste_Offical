import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Bug, Send } from "lucide-react";
import { useCreateInquiry } from "@/hooks/use-inquiries";
import { useAuth } from "@/hooks/use-auth";

export function BugReportModal() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { user } = useAuth();
  const createInquiry = useCreateInquiry();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    await createInquiry.mutateAsync({
      name: user?.displayName || "Guest",
      email: user?.email || "guest@hy.academy",
      message: `[BUG REPORT] ${title}\n\nDescription: ${description}`,
      type: "bug",
    });

    setOpen(false);
    setTitle("");
    setDescription("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="text-sm text-muted-foreground hover:text-red-500 transition-colors flex items-center gap-1.5 group">
          <Bug className="w-3.5 h-3.5 group-hover:animate-pulse" />
          <span>Report Bug</span>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-[#0A0A0A] border-white/10 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-500 italic font-black uppercase tracking-tighter">
            <Bug className="w-5 h-5" />
            Report a System Bug
          </DialogTitle>
          <DialogDescription className="text-gray-400 font-medium">
            Found something broken? Let us know and we'll fix it ASAP.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="bug-title" className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
              Bug Title / Short Summary
            </Label>
            <Input
              id="bug-title"
              placeholder="e.g. Video player won't start"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white/5 border-white/10 focus:border-red-500 transition-colors placeholder:text-gray-600"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bug-desc" className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
              Detailed Description
            </Label>
            <Textarea
              id="bug-desc"
              placeholder="What happened? How can we reproduce it?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-white/5 border-white/10 focus:border-red-500 transition-colors h-32 resize-none placeholder:text-gray-600"
              required
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={createInquiry.isPending}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-black italic uppercase tracking-widest h-12 rounded-xl flex items-center gap-2 group transition-all active:scale-95"
            >
              {createInquiry.isPending ? (
                "Submitting..."
              ) : (
                <>
                  Submit Bug Report
                  <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
