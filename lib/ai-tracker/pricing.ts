import { ModelPricing } from "./types";

/**
 * Pricing per 1 million tokens for various LLM models.
 * Prices are in USD. Last updated: 2025-07.
 */
export const PRICING: Record<string, ModelPricing> = {
  // ──────────────────────────────────────────────────────────
  // Anthropic Claude models
  // ──────────────────────────────────────────────────────────
  "claude-opus-4-5":             { input: 15.0,  output: 75.0  },
  "claude-opus-4-6":             { input: 15.0,  output: 75.0  },
  "claude-sonnet-4-5":           { input: 3.0,   output: 15.0  },
  "claude-sonnet-4-6":           { input: 3.0,   output: 15.0  },
  "claude-haiku-4-5":            { input: 0.8,   output: 4.0   },
  "claude-haiku-4-5-20251001":   { input: 0.8,   output: 4.0   },
  "claude-3-5-sonnet-20241022":  { input: 3.0,   output: 15.0  },
  "claude-3-5-haiku-20241022":   { input: 0.8,   output: 4.0   },
  "claude-3-opus-20240229":      { input: 15.0,  output: 75.0  },
  "claude-3-sonnet-20240229":    { input: 3.0,   output: 15.0  },
  "claude-3-haiku-20240307":     { input: 0.25,  output: 1.25  },

  // ──────────────────────────────────────────────────────────
  // OpenAI GPT models
  // ──────────────────────────────────────────────────────────
  "gpt-4.1":                     { input: 2.0,   output: 8.0   },
  "gpt-4.1-mini":                { input: 0.4,   output: 1.6   },
  "gpt-4.1-nano":                { input: 0.1,   output: 0.4   },
  "gpt-4o":                      { input: 2.5,   output: 10.0  },
  "gpt-4o-2024-11-20":           { input: 2.5,   output: 10.0  },
  "gpt-4o-mini":                 { input: 0.15,  output: 0.6   },
  "gpt-4-turbo":                 { input: 10.0,  output: 30.0  },
  "gpt-4-turbo-2024-04-09":      { input: 10.0,  output: 30.0  },
  "gpt-4":                       { input: 30.0,  output: 60.0  },
  "gpt-3.5-turbo":               { input: 0.5,   output: 1.5   },

  // OpenAI Reasoning models
  "o1":                          { input: 15.0,  output: 60.0  },
  "o1-mini":                     { input: 3.0,   output: 12.0  },
  "o1-preview":                  { input: 15.0,  output: 60.0  },
  "o3":                          { input: 10.0,  output: 40.0  },
  "o3-mini":                     { input: 1.1,   output: 4.4   },
  "o4-mini":                     { input: 1.1,   output: 4.4   },

  // ──────────────────────────────────────────────────────────
  // Google Gemini models
  // ──────────────────────────────────────────────────────────
  "gemini-2.5-pro":              { input: 1.25,  output: 10.0  },
  "gemini-2.5-flash":            { input: 0.15,  output: 0.6   },
  "gemini-2.0-flash":            { input: 0.1,   output: 0.4   },
  "gemini-2.0-flash-lite":       { input: 0.075, output: 0.3   },
  "gemini-1.5-pro":              { input: 1.25,  output: 5.0   },
  "gemini-1.5-flash":            { input: 0.075, output: 0.3   },
  "gemini-1.5-flash-8b":        { input: 0.0375, output: 0.15  },
  "gemini-pro":                  { input: 0.5,   output: 1.5   },
};

/**
 * Get pricing for a specific model.
 * Returns { input: 0, output: 0 } fallback if model is not found and logs a warning.
 */
export function getPrice(model: string): ModelPricing {
  const pricing = PRICING[model];

  if (!pricing) {
    console.warn(
      `[LLM Cost Tracker] No pricing found for model "${model}". Using fallback $0. ` +
        `Add it to lib/ai-tracker/pricing.ts`
    );
    return { input: 0, output: 0 };
  }

  return pricing;
}

/**
 * Calculate USD cost from token counts and model pricing.
 */
export function calculateCost(
  inputTokens: number,
  outputTokens: number,
  pricing: ModelPricing
): number {
  return (inputTokens / 1_000_000) * pricing.input +
    (outputTokens / 1_000_000) * pricing.output;
}

// Made with Bob
