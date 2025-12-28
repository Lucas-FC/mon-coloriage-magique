
import { GoogleGenAI } from "@google/genai";
import { ColoringOptions, Difficulty, ArtisticStyle, ColoringSize } from "../types";

export const generateColoringPage = async (options: ColoringOptions): Promise<{ coloring: string, model: string }> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  
  const difficultyPrompt = {
    [Difficulty.EASY]: "very simple thick bold outlines, very minimal details, huge white areas to color, perfect for small children",
    [Difficulty.MEDIUM]: "clean lines, moderate details, balanced composition for children",
    [Difficulty.HARD]: "detailed line art, intricate patterns, professional coloring book style"
  };

  const stylePrompt = {
    [ArtisticStyle.CARTOON]: "classic modern animation style, friendly and expressive characters",
    [ArtisticStyle.MANGA]: "classic Japanese manga style, big expressive eyes",
    [ArtisticStyle.REALISTIC]: "realistic proportions and detailed textures",
    [ArtisticStyle.DOODLE]: "playful hand-drawn doodle style, whimsical and loose",
    [ArtisticStyle.STAINED_GLASS]: "stained glass window style with bold dividing lines",
    [ArtisticStyle.PIXEL]: "pixel art style, structured 8-bit aesthetic"
  };

  const ratioMap = {
    [ColoringSize.SMALL]: "1:1",
    [ColoringSize.MEDIUM]: "4:3",
    [ColoringSize.LARGE]: "16:9"
  };

  const commonContext = `
    Subject: ${options.subject}. 
    Characters: ${options.characters}. 
    Location: ${options.setting}. 
    Artistic Style: ${stylePrompt[options.style]}.
  `;

  try {
    // 1. Étape 1 : Générer le Coloriage (Noir et Blanc)
    const lineArtInstruction = `
      You are a master illustrator. Create a professional BLACK AND WHITE line art for a coloring book.
      RULES: ONLY black outlines on a PURE white background. NO colors, NO grayscale, NO shading, NO shadows.
      Lines must be clean and continuous.
      COMPLEXITY: ${difficultyPrompt[options.difficulty]}.
      ${commonContext}
    `;

    const lineResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: lineArtInstruction }] },
      config: { 
        imageConfig: { 
          aspectRatio: ratioMap[options.size] as any 
        } 
      },
    });

    let coloringBase64 = "";
    for (const part of lineResponse.candidates[0].content.parts) {
      if (part.inlineData) {
        coloringBase64 = part.inlineData.data;
        break;
      }
    }

    if (!coloringBase64) throw new Error("Erreur lors de la création du dessin");

    // 2. Étape 2 : Générer le Modèle Couleur à partir du coloriage généré
    // On envoie l'image noir et blanc à l'IA avec la consigne de la colorier
    const colorInstruction = `
      Follow this exact drawing. Keep all the outlines exactly where they are.
      Add beautiful, vibrant, and solid colors to create a perfect reference model.
      Style: ${stylePrompt[options.style]}. No shading, just clean vibrant colors.
    `;

    const colorResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { 
        parts: [
          {
            inlineData: {
              data: coloringBase64,
              mimeType: 'image/png'
            }
          },
          { text: colorInstruction }
        ] 
      },
      config: { 
        imageConfig: { 
          aspectRatio: ratioMap[options.size] as any 
        } 
      },
    });

    let modelBase64 = "";
    for (const part of colorResponse.candidates[0].content.parts) {
      if (part.inlineData) {
        modelBase64 = part.inlineData.data;
        break;
      }
    }

    return { 
      coloring: `data:image/png;base64,${coloringBase64}`, 
      model: `data:image/png;base64,${modelBase64}` 
    };
  } catch (error) {
    console.error("Error generating images:", error);
    throw error;
  }
};
