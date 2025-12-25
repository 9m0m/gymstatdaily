export const GEMINI_CONFIG = {
  MODEL: 'gemini-2.0-flash',
  API_KEY: process.env.GEMINI_API_KEY || '',
  MAX_TOKENS: 1000,
  TEMPERATURE: 0.7
} as const

export function getGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured')
  }
  return apiKey
}
