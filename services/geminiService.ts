
import { GoogleGenAI, Type } from "@google/genai";
import { ShopConfig, Product } from "../types";

// Always use the named parameter `apiKey` and access `process.env.API_KEY` directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateShopConfig = async (niche: string): Promise<ShopConfig> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Design a high-end webshop for: ${niche}. Provide branding and copy. 
    IMPORTANT: The heroImagePrompt MUST describe a professional, cinematic wide shot of a futuristic high-tech datacenter with glowing server racks, sleek cables, and blue ambient lighting. The background should feel vast and technologically advanced.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          storeName: { type: Type.STRING },
          tagline: { type: Type.STRING },
          welcomeMessage: { type: Type.STRING },
          description: { type: Type.STRING },
          promotionalText: { type: Type.STRING },
          categories: { type: Type.ARRAY, items: { type: Type.STRING } },
          heroImagePrompt: { type: Type.STRING, description: "A detailed prompt for a professional high-tech datacenter background image" },
        },
        required: ["storeName", "tagline", "welcomeMessage", "description", "promotionalText", "categories", "heroImagePrompt"]
      }
    }
  });

  // Extract the generated text using the .text property (not a method).
  return JSON.parse(response.text || '{}');
};

export const generateProducts = async (niche: string): Promise<Product[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 4 flagship products for a webshop specializing in: ${niche}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            price: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
            imagePrompt: { type: Type.STRING },
          },
          required: ["id", "name", "price", "description", "category", "imagePrompt"]
        }
      }
    }
  });

  // Extract the generated text using the .text property (not a method).
  return JSON.parse(response.text || '[]');
};

export const generateAIImage = async (prompt: string, aspectRatio: "16:9" | "1:1" = "16:9"): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `Professional commercial photography, cinematic lighting, 8k resolution: ${prompt}` }]
    },
    config: {
      imageConfig: {
        aspectRatio
      }
    }
  });

  // Iterate through all parts to find the image part (inlineData).
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const base64EncodeString: string = part.inlineData.data;
      return `data:image/png;base64,${base64EncodeString}`;
    }
  }
  throw new Error("No image data returned from Gemini");
};
