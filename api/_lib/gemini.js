import { GoogleGenAI } from '@google/genai';
import { getGeminiConfig } from './env.js';

export async function generateGeminiJson({ systemInstruction, prompt, temperature = 0.2 }) {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
      temperature,
      responseMimeType: 'application/json',
    },
  });

  return {
    text: response.text || '',
    model,
  };
}

export async function generateGeminiText({ systemInstruction, contents, temperature = 0.35 }) {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
      temperature,
    },
  });

  return {
    text: response.text || '',
    model,
  };
}