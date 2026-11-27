import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type InsertInquiry, type InsertSuggestion } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// POST /api/inquiries
export function useCreateInquiry() {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertInquiry) => {
      const validated = api.inquiries.create.input.parse(data);
      const res = await fetch(api.inquiries.create.path, {
        method: api.inquiries.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.inquiries.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error('Failed to submit inquiry');
      }
      return api.inquiries.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      toast({
        title: "تم إرسال الرسالة!",
        description: "سنقوم بالرد عليك في أقرب وقت ممكن.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "فشل الإرسال",
        description: error.message === "Failed to submit inquiry" ? "عذراً، فشل إرسال الاستفسار. يرجى المحاولة لاحقاً." : error.message,
        variant: "destructive",
      });
    },
  });
}

// POST /api/suggestions
export function useCreateSuggestion() {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertSuggestion) => {
      const validated = api.suggestions.create.input.parse(data);
      const res = await fetch(api.suggestions.create.path, {
        method: api.suggestions.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.suggestions.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error('Failed to submit suggestion');
      }
      return api.suggestions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      toast({
        title: "تم استلام الاقتراح!",
        description: "شكراً لك على فكرتك الرائعة. استمتع بخصم 15% باستخدام الكود: HAMZAWY15",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "فشل إرسال الاقتراح",
        description: error.message === "Failed to submit suggestion" ? "عذراً، فشل إرسال الاقتراح. يرجى المحاولة لاحقاً." : error.message,
        variant: "destructive",
      });
    },
  });
}
