
import { GoogleGenAI } from "@google/genai";
import { MODELS } from "../constants";
import { AppSchema } from "../types";

export class GeminiService {
  // المفتاح مدمج في بيئة العمل لضمان التشغيل الفوري عند الرفع
  private getAI() {
    const key = process.env.API_KEY || "AIzaSyAYJbt_Lpm7jGLk_I9FnBtAywLkmw3ak1Q";
    return new GoogleGenAI({ apiKey: key });
  }

  async generateWithVisuals(description: string, systemPrompt: string, base64Image?: string): Promise<AppSchema> {
    const ai = this.getAI();
    const parts: any[] = [{ text: `Build this professional application based on this description: ${description}` }];
    
    if (base64Image) {
      parts.push({
        inlineData: {
          data: base64Image,
          mimeType: "image/jpeg"
        }
      });
    }

    const response = await ai.models.generateContent({
      model: MODELS.ULTRA_PRO,
      contents: { parts },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.2,
        thinkingConfig: { thinkingBudget: 32000 }
      },
    });

    if (!response.text) throw new Error("فشل المحرك في الرد، يرجى المحاولة لاحقاً.");
    return JSON.parse(response.text.trim());
  }

  async refine(current: AppSchema, feedback: string, systemPrompt: string): Promise<AppSchema> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: MODELS.ULTRA_PRO,
      contents: `CONTEXT: ${JSON.stringify(current)}\nFEEDBACK: ${feedback}\nUpdate the app based on this feedback.`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 15000 }
      }
    });
    return JSON.parse(response.text?.trim() || '{}');
  }
}
