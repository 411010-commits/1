
import { GoogleGenAI, Type } from "@google/genai";
import { Brawler, StrategyResponse } from "../types";

const GEMINI_KEY_STORAGE = "gemini_api_key";

export function getStoredApiKey(): string | null {
  if (typeof window === "undefined") return null;
  const key = localStorage.getItem(GEMINI_KEY_STORAGE);
  if (!key) return null;
  const trimmed = key.trim();
  return trimmed.length ? trimmed : null;
}

export function setStoredApiKey(key: string): void {
  if (typeof window === "undefined") return;
  const trimmed = key.trim();
  if (!trimmed) {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
    return;
  }
  localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
}

export function clearStoredApiKey(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(GEMINI_KEY_STORAGE);
}

export function hasStoredApiKey(): boolean {
  return !!getStoredApiKey();
}

/**
 * Returns whether a BYOK key exists in localStorage.
 */
export async function ensureApiKey(): Promise<boolean> {
  return hasStoredApiKey();
}

export async function getBrawlerStrategy(brawler: Brawler): Promise<StrategyResponse | null> {
  const apiKey = getStoredApiKey();
  if (!apiKey) return null;

  // Create instance right before call to use latest key
  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a competitive strategy guide for the Brawl Stars brawler: ${brawler.name}. Class: ${brawler.class}. Rarity: ${brawler.rarity}. Description: ${brawler.description}. Output strictly in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            bestModes: { type: Type.ARRAY, items: { type: Type.STRING } },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } },
            counters: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["strengths", "weaknesses", "bestModes", "tips", "counters"]
        }
      }
    });

    return JSON.parse(response.text) as StrategyResponse;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return null;
  }
}

export async function analyzeTeamComp(team: string[]): Promise<string> {
  const apiKey = getStoredApiKey();
  if (!apiKey) {
    return "AI analysis requires your Gemini key. Open AI Settings to add one.";
  }

  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this Brawl Stars team composition: ${team.join(", ")}. Provide synergy analysis and potential weaknesses for 3v3 modes. Keep it concise.`,
    });
    return response.text;
  } catch (error: any) {
    return "Could not generate team analysis. Please ensure your API key is configured and try again.";
  }
}
