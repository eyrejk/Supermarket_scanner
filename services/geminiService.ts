
import { GoogleGenAI, Type } from "@google/genai";
import { ScanResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const scanPriceTag = async (base64Image: string): Promise<ScanResult> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image,
          },
        },
        {
          text: "Analyze this image of a supermarket price tag. Extract the product name and the numerical price. If multiple items are seen, pick the most prominent one. Return only valid JSON.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "The name of the product",
          },
          price: {
            type: Type.NUMBER,
            description: "The unit price of the product",
          },
        },
        required: ["name", "price"],
      },
    },
  });

  const jsonStr = response.text?.trim() || '{"name": "Unknown Item", "price": 0}';
  try {
    return JSON.parse(jsonStr) as ScanResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return { name: "Scanning failed", price: 0 };
  }
};
