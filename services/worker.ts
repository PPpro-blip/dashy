import { WORKER_ENDPOINT, SPEEDGEN_ENDPOINT } from "@/lib/models";
import type { FlowStateResponse, RetrievedMemory } from "@/types";

export interface SendMessageOptions {
  message: string;
  thinking?: boolean;
  memoryLimit?: number;
  signal?: AbortSignal;
}

/**
 * Sends a message to the dashy-flow-state Cloudflare Worker.
 *
 * The worker:
 *   1. Creates an embedding (Jina v4)
 *   2. Searches Qdrant for relevant memories
 *   3. Optionally generates a thinking plan (Gemini)
 *   4. Generates the final reply (Groq / OpenRouter)
 *
 * Worker expects: POST / with { message, thinking, memoryLimit }
 * Worker returns: { success, reply, memories, thinking, route, model }
 */
export async function sendMessageToWorker(
  opts: SendMessageOptions
): Promise<FlowStateResponse> {
  const body = {
    message: opts.message,
    thinking: opts.thinking ?? false,
    memoryLimit: opts.memoryLimit ?? 5,
  };

  const res = await fetch(WORKER_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: opts.signal,
  });

  const data = (await res.json()) as FlowStateResponse;

  if (!res.ok || !data.success) {
    throw new Error(data.error || `Worker request failed (${res.status})`);
  }

  return data;
}

/**
 * Converts retrieved memories from the worker into Source objects
 * for display in the right drawer.
 */
export function memoriesToSources(memories: RetrievedMemory[]) {
  return memories.map((m) => ({
    id: m.id,
    title: m.payload?.title || "Memory",
    snippet: m.payload?.text || m.payload?.sourceText || "",
    score: m.score,
    type: "memory" as const,
  }));
}

export function generateImageUrl(
  prompt: string,
  modelKey: "dash-complexity" | "dash-allround" | "dash-superfast" = "dash-allround"
): string {
  const isHQ = modelKey === "dash-complexity";
  const dimension = isHQ ? 768 : 512;
  const seed = Math.floor(Math.random() * 100000);
  const finalPrompt = isHQ
    ? `${prompt}, ultra detailed, masterpiece, professional, cinematic lighting, 8k`
    : prompt;
  return `${SPEEDGEN_ENDPOINT}${encodeURIComponent(
    finalPrompt
  )}?width=${dimension}&height=${dimension}&seed=${seed}&nologo=true&model=flux`;
}

export function extractImagePrompt(prompt: string): string | null {
  const match = prompt.match(
    /(?:generate|create|make|draw|paint)\s+(?:an?\s+)?(?:image\s+(?:of\s+)?|picture\s+(?:of\s+)?)?(.+)/i
  );
  return match ? match[1].trim() : null;
}
