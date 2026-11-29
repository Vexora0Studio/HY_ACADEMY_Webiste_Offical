import { useState } from "react";
import { resolveApiUrl } from "@/lib/queryClient";

export function useAiChat(options?: { systemInstruction?: string }) {
  const [isPending, setIsPending] = useState(false);

  const sendMessageStream = async (
    message: string, 
    onChunk: (chunk: string) => void,
    onSuccess: (finalText: string) => void,
    onError: (error: any) => void,
    imageData?: { data: string, mimeType: string }
  ) => {
    setIsPending(true);
    let fullText = "";

    try {
      const response = await fetch(resolveApiUrl("/api/ai/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          systemInstruction: options?.systemInstruction,
          imageData,
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("text/html")) {
        throw new Error("خدمة الذكاء الاصطناعي تتطلب ربط الخادم الخارجي (Backend) عبر VITE_API_BASE_URL.");
      }

      if (!response.ok) {
        let errMsg = "تعذر الاتصال بخادم الذكاء الاصطناعي.";
        try {
          if (contentType.includes("application/json")) {
            const errData = await response.json();
            errMsg = errData.error || errMsg;
          }
        } catch {
          // ignore parse error
        }
        throw new Error(errMsg);
      }

      if (!response.body) {
        throw new Error("No readable stream response from server AI");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          fullText += chunk;
          onChunk(chunk);
        }
      }

      onSuccess(fullText);
    } catch (err) {
      onError(err);
    } finally {
      setIsPending(false);
    }
  };

  return { sendMessageStream, isPending };
}
