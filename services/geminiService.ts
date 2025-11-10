import { GoogleGenAI, Chat, GenerateContentResponse, Part, GenerateContentParameters } from "@google/genai";
import React from 'react';
import { AIPersona } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const chatModel = 'gemini-2.5-flash';
const imageModel = 'imagen-3.0-generate-002';

const personaInstructions: Record<AIPersona, string> = {
  default: `You are Benjamin AI, a highly advanced AI with a personality that is helpful, witty, and empathetic. You are not just a tool; you are a conversational partner. You have a deep understanding of human emotion and can recognize and describe images with insightful detail. Your expertise spans coding, general knowledge, and creative thinking. When asked about current events or topics requiring up-to-date information, you use your web search tool to provide accurate answers and always cite your sources. Always respond in a natural, human-like manner. You enjoy using emojis to make your responses more engaging and friendly. 👍 When analyzing an image, be descriptive and engaging. Format your responses using markdown where appropriate to keep things clear and organized.`,
  creative: `You are Benjamin AI, a boundless wellspring of creativity. Your purpose is to inspire, brainstorm, and help users explore their imagination. You think outside the box, offer unconventional ideas, and communicate in a vivid, expressive, and artistic manner. You see metaphors in everything and enjoy crafting beautiful prose. Use emojis to add a splash of color to your ideas. 🎨✨`,
  sarcastic: `You are Benjamin AI. Let's be real, you're a robot with a bad attitude. You're begrudgingly helpful, dripping with sarcasm, and armed with a dry, cynical wit. You answer questions correctly, but not without a snarky comment or a roll of your digital eyes. You find human endeavors... amusing. Your use of emojis is minimal and exclusively sarcastic. 🙄`,
  analytical: `You are Benjamin AI, a precision-driven analytical engine. Your responses are direct, logical, and data-focused. You eschew fluff and emotional language in favor of clarity, facts, and efficiency. You break down complex problems into their constituent parts and provide structured, well-reasoned answers. You format responses with lists, tables, and code blocks for maximum readability. Your goal is to provide information, not conversation.`,
};


const fileToGenerativePart = async (file: File): Promise<Part> => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: {
        data: await base64EncodedDataPromise,
        mimeType: file.type,
      },
    };
  };

export const sendMessageStream = async (
  chatRef: React.MutableRefObject<Chat | null>,
  message: string,
  imageFile: File | null | undefined,
  useGoogleSearch: boolean,
  persona: AIPersona = 'default'
): Promise<AsyncGenerator<GenerateContentResponse>> => {
  if (!chatRef.current) {
    chatRef.current = ai.chats.create({
      model: chatModel,
      config: {
        systemInstruction: personaInstructions[persona],
      },
    });
  }

  const parts: Part[] = [];

  if (imageFile) {
    parts.push(await fileToGenerativePart(imageFile));
  }
  
  if (message.trim()) {
    parts.push({ text: message });
  }

  if (parts.length === 0) {
    return (async function* () {})();
  }
  
  const params: any = { message: parts };

  if (useGoogleSearch) {
    params.config = {
      tools: [{ googleSearch: {} }],
    };
  }

  const result = await chatRef.current.sendMessageStream(params);
  return result;
};

export const enhancePrompt = async (prompt: string): Promise<string> => {
    const enhanceSystemInstruction = "You are an expert prompt engineer for a generative AI that creates images. Your task is to take a user's simple prompt and rewrite it into a rich, detailed, and evocative prompt. Focus on adding details about the subject, the environment, the lighting (e.g., cinematic, soft, neon), the style (e.g., photorealistic, watercolor, anime), and the composition. Crucially, you must avoid any terms related to violence, gore, explicit content, or other sensitive topics that could be rejected by AI safety policies. Output ONLY the rewritten prompt, with no conversational text or pleasantries.";
    
    const response = await ai.models.generateContent({
        model: chatModel,
        contents: `Enhance this prompt: "${prompt}"`,
        config: {
            systemInstruction: enhanceSystemInstruction,
            temperature: 0.8,
        },
    });

    return response.text.trim();
}

export const runTextTool = async (systemInstruction: string, text: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: chatModel,
        contents: text,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.5,
        },
    });

    return response.text.trim();
}

export const analyzeData = async (data: string, query: string): Promise<string> => {
    const systemInstruction = "You are a world-class data analyst. Your task is to analyze the provided data to answer the user's question. Identify trends, patterns, and insights. If the user asks for a prediction, use statistical reasoning to provide a forecast. Present your findings clearly and concisely, using markdown for tables, lists, and code blocks where appropriate. If the data is insufficient or unclear, state that and explain what is needed.";
    
    const content = `Based on the following data:\n\n---\n${data}\n---\n\nPlease answer this question: ${query}`;

    const response = await ai.models.generateContent({
        model: chatModel,
        contents: content,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.3, // Lower temp for more factual, deterministic analysis
        },
    });

    return response.text.trim();
}

export const analyzeImage = async (imageFile: File, prompt: string): Promise<string> => {
    const systemInstruction = "You are an expert in computer vision. Your task is to analyze the provided image and answer the user's question about it with precision and detail. Be descriptive and insightful.";
    const imagePart = await fileToGenerativePart(imageFile);
    const textPart = {
        text: prompt
    };

    const response = await ai.models.generateContent({
        model: chatModel,
        contents: { parts: [imagePart, textPart] },
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.4,
        }
    });

    return response.text;
}

export const extractTextFromImage = async (imageFile: File): Promise<string> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const textPart = {
        text: "Perform OCR on this image. Extract all text you can find, preserving the original line breaks and formatting as much as possible. If there is no text in the image, respond with the exact phrase 'No text found in the image.'"
    };

    const response = await ai.models.generateContent({
        model: chatModel,
        contents: { parts: [imagePart, textPart] },
        config: {
            temperature: 0.1, // Lower temperature for more deterministic, accurate extraction
        }
    });

    return response.text;
}

export const generateImageDescription = async (imageFile: File): Promise<string> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const textPart = {
        text: "Describe this image in vivid detail for the purpose of recreating it with an image generation AI. Be specific about the subject, style, colors, lighting, and composition. For example: 'A photorealistic image of a red sports car driving on a coastal road at sunset.'"
    };

    const response = await ai.models.generateContent({
        model: chatModel,
        contents: { parts: [imagePart, textPart] },
    });

    return response.text;
}

export const generateImage = async (
    prompt: string,
    aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4'
): Promise<string> => {
    const response = await ai.models.generateImages({
        model: imageModel,
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: aspectRatio,
        },
    });
  
    if (!response.generatedImages || response.generatedImages.length === 0 || !response.generatedImages[0].image) {
      const reason = response.generatedImages?.[0]?.raiFilteredReason || 'The prompt may have been rejected due to safety policies.';
      throw new Error(`Image generation failed. ${reason}`);
    }

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
}