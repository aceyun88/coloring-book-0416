import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateColoringImage(prompt: string): Promise<string> {
  try {
    const finalPrompt = `${prompt}, coloring book page for kids, black and white line art, bold outlines, minimalist, white background, no shading, high contrast, clean lines, cute style`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{ text: finalPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
}

export async function generateCoverImage(name: string, topic: string): Promise<string> {
  try {
    const finalPrompt = `Cute and bright illustration for a children's coloring book cover about ${topic}. Include a happy character. Mention the name "${name}" in a creative way or leave space. Vibrant colors, playful style, for kids.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{ text: finalPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4",
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No cover image data found");
  } catch (error) {
    console.error("Error generating cover:", error);
    throw error;
  }
}
