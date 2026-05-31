import { ModelPricing } from "./types";

/**
 * Pricing per 1 million tokens for various LLM models
 * Prices are in USD and reflect current rates as of the implementation date
 */
export const PRICING: Record<string, ModelPricing> = {
  // Anthropic Claude models
  "claude-opus-4-6": {
    input: 15.0,
    output: 75.0,
  },
  "claude-sonnet-4-6": {
    input: 3.0,
    output: 15.0,
  },
  "claude-haiku-4-5-20251001": {
    input: 0.8,
    output: 4.0,
  },
  "claude-3-5-sonnet-20241022": {
    input: 3.0,
    output: 15.0,
  },
  "claude-3-5-haiku-20241022": {
    input: 0.8,
    output: 4.0,
  },
  "claude-3-opus-20240229": {
    input: 15.0,
    output: 75.0,
  },
  "claude-3-sonnet-20240229": {
    input: 3.0,
    output: 15.0,
  },
  "claude-3-haiku-20240307": {
    input: 0.25,
    output: 1.25,
  },

  // OpenAI GPT models
  "gpt-4o": {
    input: 2.5,
    output: 10.0,
  },
  "gpt-4o-mini": {
    input: 0.15,
    output: 0.6,
  },
  "gpt-4-turbo": {
    input: 10.0,
    output: 30.0,
  },
  "gpt-4-turbo-2024-04-09": {
    input: 10.0,
    output: 30.0,
  },
  "gpt-4": {
    input: 30.0,
    output: 60.0,
  },
  "gpt-4-32k": {
    input: 60.0,
    output: 120.0,
  },
  "gpt-3.5-turbo": {
    input: 0.5,
    output: 1.5,
  },
  "gpt-3.5-turbo-16k": {
    input: 3.0,
    output: 4.0,
  },

  // Google Gemini models
  "gemini-1.5-pro": {
    input: 1.25,
    output: 5.0,
  },
  "gemini-1.5-flash": {
    input: 0.075,
    output: 0.3,
  },
  "gemini-1.5-flash-8b": {
    input: 0.0375,
    output: 0.15,
  },
  "gemini-1.0-pro": {
    input: 0.5,
    output: 1.5,
  },
  "gemini-pro": {
    input: 0.5,
    output: 1.5,
  },
  "gemini-pro-vision": {
    input: 0.5,
    output: 1.5,
  },
};

/**
 * Get pricing for a specific model
 * Returns a fallback pricing of 0 if model is not found and logs a warning
 */
export function getPrice(model: string): ModelPricing {
  const pricing = PRICING[model];
  
  if (!pricing) {
    console.warn(
      `[LLM Cost Tracker] No pricing found for model "${model}". Using fallback pricing of $0. ` +
      `Please add pricing for this model in lib/ai-tracker/pricing.ts`
    );
    return { input: 0, output: 0 };
  }
  
  return pricing;
}

/**
 * Calculate cost based on token usage and model pricing
 */
export function calculateCost(
  inputTokens: number,
  outputTokens: number,
  pricing: ModelPricing
): number {
  const inputCost = (inputTokens / 1_000_000) * pricing.input;
  const outputCost = (outputTokens / 1_000_000) * pricing.output;
  return inputCost + outputCost;
}

// Made with Bob
