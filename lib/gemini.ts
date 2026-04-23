import 'server-only';
import { GoogleGenAI } from '@google/genai';

export const TEXT_MODEL = 'gemini-2.5-flash';
export const EMBED_MODEL = 'gemini-embedding-001';
export const EMBED_DIM = 768;

let client: GoogleGenAI | null = null;

export function getGemini(): GoogleGenAI {
  if (client) return client;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }
  client = new GoogleGenAI({ apiKey });
  return client;
}
