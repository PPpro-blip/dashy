import type { DigestResponse } from "@/types";

const DIGEST_ENDPOINT = "https://dashy-digest.kamleshprathampandey.workers.dev";

export interface DigestOptions {
  user?: string;
  assistant?: string;
  title?: string;
  text?: string;
}

/**
 * Sends a conversation to the dashy-digest Cloudflare Worker.
 *
 * The worker:
 *   1. Decides if the conversation is worth remembering (Gemini)
 *   2. Chunks the text
 *   3. Creates embeddings (Jina v4)
 *   4. Stores into Qdrant
 *
 * Worker expects: POST / with { user, assistant, title, text }
 * Worker returns: { success, stored, memoryId, title, chunkCount }
 */
export async function sendToDigest(
  opts: DigestOptions
): Promise<DigestResponse> {
  const body = {
    user: opts.user ?? "",
    assistant: opts.assistant ?? "",
    title: opts.title ?? "",
    text: opts.text ?? "",
  };

  const res = await fetch(DIGEST_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as DigestResponse;

  if (!res.ok || !data.success) {
    throw new Error(data.error || `Digest request failed (${res.status})`);
  }

  return data;
}

/**
 * Convenience: send a user+assistant exchange to digest for memory storage.
 * Non-blocking — errors are caught and logged, never thrown.
 */
export async function storeMemory(
  userMessage: string,
  assistantReply: string,
  title?: string
): Promise<DigestResponse | null> {
  try {
    return await sendToDigest({
      user: userMessage,
      assistant: assistantReply,
      title,
    });
  } catch (err) {
    console.error("[DashyCore] Memory storage failed:", err);
    return null;
  }
}