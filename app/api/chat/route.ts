// src/services/geminiService.ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.VITE_GEMINI_API_KEY,
});

export async function POST(request: Request) {
  const { prompt } = await request.json();

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  return Response.json({ text: response.text ?? "" });
}
