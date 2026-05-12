import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function classifyComplaint(description: string): Promise<string> {
  try {
    const prompt = `You are a complaint classifier. Given a user complaint text, classify it into exactly one of three categories: "Roads", "Drainage", or "Dustbins".  
- Roads = any issue with paved/unpaved paths, potholes, footpaths, traffic signs, street lights.  
- Drainage = water logging, blocked/ broken drains, sewer overflow, stormwater issues.  
- Dustbins = waste bins, garbage collection, litter, open dumping.  

If none apply, output "Other".  
Only output the category name, nothing else.  

User complaint: "${description}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text?.trim() || "Other";
  } catch (error) {
    console.error("AI Classification failed:", error);
    return "Other";
  }
}
