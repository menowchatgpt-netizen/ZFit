import { ENV } from '@/constants/config';

/**
 * Minimal Gemini REST client. Uses the free-tier
 * `generativelanguage.googleapis.com/v1beta/models/<model>:generateContent`
 * endpoint with an API key, so we don't need a server.
 *
 * Streaming would require SSE which Expo's fetch doesn't fully support
 * across platforms — we simulate progressive feel client-side instead
 * (see `ChatComposer`).
 */

export type GeminiRole = 'user' | 'model';

export interface GeminiMessage {
  role: GeminiRole;
  parts: Array<{ text: string }>;
}

interface GenerateContentResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
    safetyRatings?: unknown;
  }>;
  promptFeedback?: { blockReason?: string };
}

export interface GenerateOptions {
  systemInstruction?: string;
  history: GeminiMessage[];
  /** A clear user turn appended to history. */
  userMessage: string;
  temperature?: number;
  maxOutputTokens?: number;
  /** When true the model is asked to return JSON only. */
  json?: boolean;
}

export class GeminiError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'GeminiError';
  }
}

export async function generate(opts: GenerateOptions): Promise<string> {
  if (!ENV.GEMINI_API_KEY) {
    throw new GeminiError('Missing EXPO_PUBLIC_GEMINI_API_KEY');
  }

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${ENV.GEMINI_MODEL}:generateContent` +
    `?key=${ENV.GEMINI_API_KEY}`;

  const contents: GeminiMessage[] = [
    ...opts.history,
    { role: 'user', parts: [{ text: opts.userMessage }] },
  ];

  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: opts.temperature ?? 0.7,
      maxOutputTokens: opts.maxOutputTokens ?? 1024,
      responseMimeType: opts.json ? 'application/json' : 'text/plain',
    },
  };
  if (opts.systemInstruction) {
    body.systemInstruction = { role: 'system', parts: [{ text: opts.systemInstruction }] };
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (e) {
    throw new GeminiError('Network error reaching Gemini', e);
  }

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new GeminiError(`Gemini ${res.status}: ${txt.slice(0, 200)}`);
  }

  const data = (await res.json()) as GenerateContentResponse;
  if (data.promptFeedback?.blockReason) {
    throw new GeminiError(`Blocked: ${data.promptFeedback.blockReason}`);
  }
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) throw new GeminiError('Empty response');
  return text;
}

/** Helper for callers that asked for JSON: strips ```json fences and parses. */
export function parseJsonResponse<T>(text: string): T {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}
