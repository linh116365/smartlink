import { GoogleGenAI } from "@google/genai";
import { Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

interface MetadataResponse {
  title: string;
  description: string;
}

export const generateLinkMetadata = async (url: string): Promise<MetadataResponse> => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return { title: 'New Link', description: 'No description generated.' };
  }

  try {
    const prompt = `
      Analyze this URL: ${url}
      Provide a concise, catchy title and a short marketing description (max 2 sentences) suitable for a link preview.
      If the URL is generic or inaccessible, generate a generic placeholder based on the domain name.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["title", "description"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI");
    
    return JSON.parse(jsonText) as MetadataResponse;

  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: 'Generated Link',
      description: 'Could not fetch metadata automatically.'
    };
  }
};