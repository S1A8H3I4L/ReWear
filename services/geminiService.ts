
import { GoogleGenAI, Type } from "@google/genai";

/* Initialize Gemini API using process.env.API_KEY directly as per SDK guidelines */
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  /**
   * Generates an optimized description and tags for a clothing item based on title and category.
   */
  async optimizeListing(title: string, category: string, condition: string) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I am listing a ${condition} ${title} in the ${category} category on a sustainable clothing exchange app. 
        Please provide a compelling, professional description (max 150 words) and 5 relevant search tags.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              tags: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["description", "tags"]
          }
        }
      });
      return JSON.parse(response.text);
    } catch (error) {
      console.error("Gemini optimization failed:", error);
      return null;
    }
  },

  /**
   * Suggests an appropriate point value for an item based on description and condition.
   */
  async suggestPoints(title: string, description: string, condition: string) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Given an item: "${title}" with description "${description}" and condition "${condition}", 
        recommend a point value between 50 and 500 for a community exchange. Give a single integer value.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedPoints: { type: Type.INTEGER }
            },
            required: ["suggestedPoints"]
          }
        }
      });
      return JSON.parse(response.text);
    } catch (error) {
      console.error("Gemini points suggestion failed:", error);
      return { suggestedPoints: 100 };
    }
  }
};
