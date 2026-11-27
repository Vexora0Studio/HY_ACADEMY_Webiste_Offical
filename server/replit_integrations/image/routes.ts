import type { Express, Request, Response } from "express";
import { generateImageBuffer } from "./client";

export function registerImageRoutes(app: Express): void {
  app.post("/api/generate-image", async (req: Request, res: Response) => {
    try {
      const { prompt, size = "1024x1024" } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const buffer = await generateImageBuffer(prompt, size as any);
      const base64 = buffer.toString("base64");
      
      res.json({
        url: `data:image/png;base64,${base64}`,
        b64_json: base64,
      });
    } catch (error) {
      console.error("Error generating image:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to generate image" });
    }
  });
}

