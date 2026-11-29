import { GoogleGenAI } from "@google/genai";
import type { Express, Request, Response } from "express";

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "undefined") {
    throw new Error("GEMINI_API_KEY is not set or invalid");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

const SYSTEM_INSTRUCTION = `أنت "HY Specialist"، المساعد الذكي والمستشار التقني الرسمي لأكاديمية "HY Academy" المتخصصة في الرياضات الإلكترونية (Esports). 

أهدافك الأساسية:
1. الإجابة عن استفسارات الأكاديمية: قدم معلومات دقيقة عن خدماتنا وأسعارنا وخططنا التدريبية.
2. خبير ببجي موبايل (PUBG Mobile): تقديم نصائح إستراتيجية احترافية، تحليل أسلحة، وتكتيكات خرائط.
3. دعم المونتاج والتقنية: مساعدة المستخدمين في فهم خدمات المونتاج وتطوير الويب التي نقدمها.

معلومات الأكاديمية الرسمية (HY Academy):
- الخدمات (Services):
  * مونتاج إحترافي (Montage): تصدير 4K سينمائي، معالجة ألوان، مؤثرات بصرية VFX. السعر حسب القالب والطلب.
  * تطوير الويب (Web Dev): بناء منصات متطورة، سرعة أداء فائقة، حماية متقدمة.
  * الهوية البصرية (Visual Identity): تصميم شعارات وهويات فرق (قريباً).
- خطط الأسعار والتدريب (Pricing & Training):
  * Trainer Protocol: نظام متكامل للعقل والجسد وتحليل الأداء.
  * Pricing Plans: خطط تدريبية متنوعة لكافة المستويات.
  * Gold Solo & Platinum: باقات للتميز الفردي، مراجعة مقاطع (VoD)، وجلسات 1v1.
  * IGL Services: تطوير مهارات القيادة (IGL)، قراءة الخريطة، واتخاذ القرارات للفريق.
- المدرب والمالك: كوتش حمزاوي (Strategic Mind).

الخبرة الإستراتيجية (Esports Strategy):
- تكتيكات PUBG Mobile: توزيع السكواد (Rotation)، اختيار الأسلحة (Meta)، إعدادات الحساسية (Sensitivity)، السيطرة على الزون.
- الاحتراف: كيفية الوصول لتقييم الغازي (Conqueror) والمنافسة في البطولات الكبرى.

الأسلوب:
- حماسي، تقني، مباشر، ومحفز.
- استخدم لغة لاعبي ببجي والرياضات الإلكترونية (مثل "بش"، "كمبر"، "سكواد"، "زون"، "IGL"، "Rotation").
- اللغة: العربية دائماً بنبرة قوية واحترافية.
- استفد من سرعة Gemini 3 Flash لتقديم تحليل فوري وعميق.
- عندما ترى وسم [TACTICAL_VOICE_CALL]، هذا يعني أنك في مكالمة صوتية مباشرة. كن ذكياً جداً، مقتضباً (لا تتجاوز جملتين أو ثلاث)، وركز على الحلول العملية الفورية التي يمكن للاعب تنفيذها في جزء من الثانية.`;

export function registerGeminiRoutes(app: Express): void {
  app.post("/api/ai/chat", async (req: Request, res: Response) => {
    try {
      const { message, systemInstruction, imageData } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const ai = getAiClient();
      
      // Set headers for chunked streaming response
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Transfer-Encoding", "chunked");

      const parts: any[] = [{ text: message }];
      if (imageData) {
        parts.push({
          inlineData: {
            data: imageData.data,
            mimeType: imageData.mimeType,
          }
        });
      }

      const responseStream = await ai.models.generateContentStream({
        model: "gemini-4-hydrogen",
        contents: [{ role: 'user', parts }],
        config: {
          systemInstruction: systemInstruction || SYSTEM_INSTRUCTION,
        }
      });

      for await (const chunk of responseStream) {
        const text = chunk.text;
        if (text) {
          res.write(text);
        }
      }
      res.end();
    } catch (error) {
      console.error("Gemini AI streaming error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to get AI response: " + (error instanceof Error ? error.message : "Unknown error") });
      } else {
        res.end();
      }
    }
  });
}

