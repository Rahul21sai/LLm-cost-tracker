import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { CallOptions } from "./types";
import { getPrice, calculateCost } from "./pricing";
import { insertUsageLog } from "./db";

/**
 * Tracked chat function that wraps LLM provider SDKs
 * Transparently logs token usage and cost to the database
 */
export async function trackedChat(
  provider: "anthropic" | "openai" | "gemini",
  params: any,
  opts: CallOptions = {}
): Promise<any> {
  const startTime = Date.now();

  try {
    let response: any;
    let model: string;
    let inputTokens: number;
    let outputTokens: number;

    switch (provider) {
      case "anthropic":
        response = await callAnthropic(params);
        model = params.model || response.model;
        inputTokens = response.usage?.input_tokens || 0;
        outputTokens = response.usage?.output_tokens || 0;
        break;

      case "openai":
        response = await callOpenAI(params);
        model = params.model || response.model;
        inputTokens = response.usage?.prompt_tokens || 0;
        outputTokens = response.usage?.completion_tokens || 0;
        break;

      case "gemini":
        response = await callGemini(params);
        model = params.model || "gemini-1.5-pro";
        inputTokens = response.usageMetadata?.promptTokenCount || 0;
        outputTokens = response.usageMetadata?.candidatesTokenCount || 0;
        break;

      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }

    const latencyMs = Date.now() - startTime;

    // Calculate cost
    const pricing = getPrice(model);
    const costUsd = calculateCost(inputTokens, outputTokens, pricing);

    // Log to database (fire-and-forget, non-blocking)
    setImmediate(() => {
      insertUsageLog({
        provider,
        model,
        feature: opts.feature || null,
        user_id: opts.userId || null,
        tags: opts.tags ? JSON.stringify(opts.tags) : null,
        input_tokens: inputTokens,
        output_tokens: outputTokens,
        cost_usd: costUsd,
        latency_ms: latencyMs,
      });
    });

    return response;
  } catch (error) {
    console.error(`[LLM Cost Tracker] Error calling ${provider}:`, error);
    throw error;
  }
}

/**
 * Call Anthropic API
 */
async function callAnthropic(params: any): Promise<any> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable is not set");
  }

  const client = new Anthropic({ apiKey });
  return await client.messages.create(params);
}

/**
 * Call OpenAI API
 */
async function callOpenAI(params: any): Promise<any> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }

  const client = new OpenAI({ apiKey });
  return await client.chat.completions.create(params);
}

/**
 * Call Google Gemini API
 */
async function callGemini(params: any): Promise<any> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_AI_API_KEY environment variable is not set");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: params.model || "gemini-1.5-pro" });

  // Convert messages format to Gemini format if needed
  let prompt: string;
  if (params.messages) {
    // Convert OpenAI-style messages to a single prompt
    prompt = params.messages
      .map((msg: any) => `${msg.role}: ${msg.content}`)
      .join("\n");
  } else if (params.prompt) {
    prompt = params.prompt;
  } else {
    throw new Error("Either 'messages' or 'prompt' must be provided for Gemini");
  }

  const result = await model.generateContent(prompt);
  const response = result.response;

  return {
    text: response.text(),
    usageMetadata: response.usageMetadata,
    model: params.model || "gemini-1.5-pro",
  };
}

/**
 * Convenience wrapper for Anthropic
 */
export async function trackedAnthropic(
  params: Anthropic.MessageCreateParams,
  opts: CallOptions = {}
): Promise<Anthropic.Message> {
  return trackedChat("anthropic", params, opts);
}

/**
 * Convenience wrapper for OpenAI
 */
export async function trackedOpenAI(
  params: OpenAI.Chat.ChatCompletionCreateParams,
  opts: CallOptions = {}
): Promise<OpenAI.Chat.ChatCompletion> {
  return trackedChat("openai", params, opts);
}

/**
 * Convenience wrapper for Gemini
 */
export async function trackedGemini(
  params: { model?: string; prompt?: string; messages?: any[] },
  opts: CallOptions = {}
): Promise<any> {
  return trackedChat("gemini", params, opts);
}

// Made with Bob
