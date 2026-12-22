import "server-only";
import OpenAI from "openai";

/** Override with OPENAI_MODEL; the default is a small, low-cost model that fits simple extraction. */
export const AI_MODEL = process.env.OPENAI_MODEL || "gpt-5.4-mini";

/** Natural-language features are optional; the app works fully without them. */
export function aiEnabled(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

let client: OpenAI | null = null;
export function openai(): OpenAI {
  client ??= new OpenAI();
  return client;
}

/** Shared request options: low reasoning effort (simple extraction) and a cap on output length. */
export function baseRequest() {
  return {
    model: AI_MODEL,
    max_output_tokens: 8000,
    reasoning: { effort: "low" as const },
  };
}

export function aiErrorMessage(e: unknown): string {
  if (e instanceof OpenAI.RateLimitError) return "rate_limited";
  if (e instanceof OpenAI.AuthenticationError) return "ai_auth";
  if (e instanceof OpenAI.APIError) return `ai_error_${e.status ?? "unknown"}`;
  return "ai_unavailable";
}
