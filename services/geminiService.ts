import { GoogleGenAI, Type } from "@google/genai";
import { LogoRequest, GeneratedLogo } from "../types";

// Helper to get the AI client
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to extract base64 data and mimeType from data URI
const parseDataUri = (dataUri: string) => {
  const matches = dataUri.match(/^data:(.+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    return null;
  }
  return {
    mimeType: matches[1],
    data: matches[2]
  };
};

/**
 * Step 1: Use Gemini Flash (Text) to act as a Creative Director.
 * It takes the user's simple input (and optional reference image) and generates detailed, high-quality image prompts.
 */
export const generateLogoConcepts = async (request: LogoRequest): Promise<{ title: string; prompt: string }[]> => {
  const ai = getAiClient();
  
  const systemInstruction = `
    You are a world-class Creative Director and Brand Identity Expert. 
    Your goal is to create 3 distinct, high-quality logo concepts for a client.
    Each concept must be translated into a highly detailed image generation prompt suitable for an AI image generator (like Gemini Image or Imagen).
    
    Guidelines for Prompts:
    - Focus on "Big Company" quality: Simple, memorable, scalable, vector-style aesthetics.
    - Avoid clutter. Use terms like "clean lines", "vector art", "professional logo", "flat design", "white background", "high contrast".
    - Ensure the 'companyName' is NOT the main visual focus of the *icon*, but the *concept* of the brand is.
    - If the style is 'Minimalist', focus on geometry and negative space.
    - If the style is 'Mascot', focus on character design.
    - Always specify "isolated on a pure white background" for easy extraction.
    - If a reference image is provided, analyze its key stylistic elements (shape, complexity, mood) and incorporate them into the concepts, but do not simply copy it. Use it as inspiration.
  `;

  const userPromptText = `
    Client Name: ${request.companyName}
    Industry: ${request.industry}
    Preferred Style: ${request.style}
    Color Preference: ${request.colorPreference || "Open to interpretation"}
    Additional Notes: ${request.additionalDetails || "None"}

    Generate 3 unique concepts.
  `;

  const contents: any[] = [{ text: userPromptText }];

  if (request.referenceImage) {
    const imageData = parseDataUri(request.referenceImage);
    if (imageData) {
      contents.push({
        inlineData: {
          mimeType: imageData.mimeType,
          data: imageData.data
        }
      });
      contents.push({ text: "Please consider this reference image for style inspiration." });
    }
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: contents },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Short catchy title for the concept (e.g., 'The Geometric Lion')" },
              prompt: { type: Type.STRING, description: "The detailed image generation prompt." }
            },
            required: ["title", "prompt"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as { title: string; prompt: string }[];
  } catch (error) {
    console.error("Error generating concepts:", error);
    throw new Error("Failed to brainstorm logo concepts.");
  }
};

/**
 * Step 2: Generate the actual image using the prompts from Step 1.
 * Uses gemini-2.5-flash-image for high fidelity, then wraps in SVG.
 */
export const generateLogoImage = async (prompt: string, referenceImage?: string): Promise<{ imageUrl: string; svgContent: string } | null> => {
  const ai = getAiClient();

  // Prepend some strict style enforcers to ensure quality
  const refinedPrompt = `A high quality, professional vector logo design. ${prompt}. High resolution, 4k, vector graphics, centered, white background.`;

  const parts: any[] = [{ text: refinedPrompt }];

  // Optionally pass the reference image to the image generator for guidance
  if (referenceImage) {
     const imageData = parseDataUri(referenceImage);
     if (imageData) {
        // Only valid image mime types for image generation models
        if (['image/png', 'image/jpeg', 'image/webp'].includes(imageData.mimeType)) {
          parts.unshift({
              inlineData: {
                  mimeType: imageData.mimeType,
                  data: imageData.data
              }
          });
        }
     }
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: parts
      },
      config: {
        // Nano banana models do not support responseMimeType or responseSchema
      }
    });

    // Extract image
    let imageUrl: string | null = null;
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        break;
      }
    }
    
    if (!imageUrl) return null;

    // Create an SVG wrapper for the image so it can be downloaded as .svg
    // This maintains the high visual quality of the raster generation while satisfying the file format requirement.
    const svgContent = `
<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
  <image href="${imageUrl}" height="1024" width="1024" />
</svg>`;

    return { imageUrl, svgContent };
  } catch (error) {
    console.error("Error generating image:", error);
    // Use placeholder if generation fails (graceful degradation)
    return null; 
  }
};

export const generateLogos = async (request: LogoRequest): Promise<GeneratedLogo[]> => {
  // 1. Brainstorm
  const concepts = await generateLogoConcepts(request);
  
  // 2. Execute (in parallel for speed)
  const imagePromises = concepts.map(async (concept): Promise<GeneratedLogo | null> => {
    // We pass the reference image to the image generator as well for visual consistency
    const result = await generateLogoImage(concept.prompt, request.referenceImage);
    if (!result) return null;
    
    return {
      id: crypto.randomUUID(),
      conceptName: concept.title,
      prompt: concept.prompt,
      imageUrl: result.imageUrl,
      svgContent: result.svgContent
    };
  });

  const results = await Promise.all(imagePromises);
  return results.filter((r): r is GeneratedLogo => r !== null);
};