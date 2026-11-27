import { useState } from "react";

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
      const response = await fetch("/api/ai/chat", {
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

      if (!response.ok) {
        let errMsg = "Failed to query server AI";
        try {
          const errData = await response.json();
          errMsg = errData.error || errMsg;
        } catch {
          // ignore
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
