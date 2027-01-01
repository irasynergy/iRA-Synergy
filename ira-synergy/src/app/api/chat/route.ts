import {
  streamText,
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  toUIMessageStream,
  isStepCount,
  type UIMessage,
} from "ai";
import { createGoogle } from "@ai-sdk/google";
import { z } from "zod";
import { iraTools } from "@/lib/ai/tools";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { runLocalAssistant } from "@/lib/ai/local-engine";
import type { SupportedLanguage } from "@/lib/ai/knowledge";

export const maxDuration = 30;

// Module-level cached Google provider instance
let cachedGoogleKey = "";
let cachedGoogleProvider: ReturnType<typeof createGoogle> | null = null;

function getGoogleProvider(apiKey: string) {
  if (!cachedGoogleProvider || cachedGoogleKey !== apiKey) {
    cachedGoogleKey = apiKey;
    cachedGoogleProvider = createGoogle({ apiKey });
  }
  return cachedGoogleProvider;
}

// In-memory sliding-window rate limiter (25 requests / 60s per IP)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 25;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (hits.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  ipHits.set(ip, hits);
  if (ipHits.size > 1000) {
    for (const [k, arr] of ipHits.entries()) {
      const valid = arr.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) ipHits.delete(k);
      else ipHits.set(k, valid);
    }
  }
  return false;
}

const requestSchema = z.object({
  messages: z.array(z.any()).min(1).max(40),
  currentProductSlug: z.string().max(160).optional(),
  preferredLanguage: z.enum(["en", "hi", "mr", "hinglish"]).optional(),
});

function buildLocalStreamResponse(
  messages: UIMessage[],
  opts: { currentProductSlug?: string; preferredLanguage?: SupportedLanguage }
): Response {
  const localResult = runLocalAssistant(messages as never, opts);

  const stream = createUIMessageStream({
    execute({ writer }) {
      writer.write({ type: "start" });

      if (localResult.cards) {
        writer.write({
          type: "data-ira-cards",
          data: localResult.cards,
        });
      }

      const textId = `local-${Date.now()}`;
      writer.write({ type: "text-start", id: textId });
      // Stream in small chunks for a smooth, responsive feel
      const chunkSize = 24;
      for (let i = 0; i < localResult.text.length; i += chunkSize) {
        writer.write({
          type: "text-delta",
          id: textId,
          delta: localResult.text.slice(i, i + chunkSize),
        });
      }
      writer.write({ type: "text-end", id: textId });
      writer.write({ type: "finish", finishReason: "stop" });
    },
  });

  return createUIMessageStreamResponse({
    stream,
    headers: {
      "X-iRA-Engine": "local",
    },
  });
}

export async function POST(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";

  if (isRateLimited(ip)) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please wait a moment and try again." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON payload." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: "Invalid chat request." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const rawMessages = parsed.data.messages as UIMessage[];
  const trimmedMessages = rawMessages.slice(-14);

  // Guard against overly long user messages
  for (const m of trimmedMessages) {
    if (m.role === "user" && Array.isArray(m.parts)) {
      const combinedLength = m.parts
        .filter((p): p is { type: "text"; text: string } => p.type === "text" && typeof p.text === "string")
        .reduce((acc, p) => acc + p.text.length, 0);
      if (combinedLength > 2000) {
        return new Response(
          JSON.stringify({ error: "Message is too long (max 2000 characters)." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
    }
  }

  const { currentProductSlug, preferredLanguage } = parsed.data;
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    ""
  ).trim();

  // No Gemini key configured -> run 100% free built-in local website intelligence
  if (!apiKey) {
    return buildLocalStreamResponse(trimmedMessages, {
      currentProductSlug,
      preferredLanguage,
    });
  }

  try {
    const googleProvider = getGoogleProvider(apiKey);
    const modelId = (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim();
    const modelMessages = await convertToModelMessages(trimmedMessages);

    const result = streamText({
      model: googleProvider(modelId),
      system: buildSystemPrompt(currentProductSlug, preferredLanguage),
      messages: modelMessages,
      tools: iraTools,
      stopWhen: isStepCount(5),
      temperature: 0.2,
      maxOutputTokens: 700,
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
      headers: {
        "X-iRA-Engine": `gemini:${modelId}`,
      },
    });
  } catch (err) {
    console.error("[iRA Assistant] Gemini error, falling back to local engine:", err);
    return buildLocalStreamResponse(trimmedMessages, {
      currentProductSlug,
      preferredLanguage,
    });
  }
}
