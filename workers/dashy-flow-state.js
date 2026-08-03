const COLLECTION = "dashy-memory";
const VECTOR_NAME = "dashy";
const EMBEDDING_MODEL = "jina-embeddings-v4";
const MAX_MEMORY_LIMIT = 10;

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    if (request.method !== "POST") {
      return json({ success: false, error: "POST only" }, 405, request, env);
    }

    try {
      const body = await request.json().catch(() => ({}));
      const message = cleanText(body?.message);

      if (!message) {
        return json({ success: false, error: "message is required" }, 400, request, env);
      }

      const thinkingEnabled = Boolean(body?.thinking || body?.thinkingMode);
      const memoryLimit = clampInteger(body?.memoryLimit, 5, 0, MAX_MEMORY_LIMIT);
      const route = pickRoute(message, thinkingEnabled, env);

      const embedding = await getEmbedding(message, env);
      const memories = await searchQdrant(embedding, memoryLimit, env);
      const thinking = thinkingEnabled && supportsThinking(route)
        ? await makeThinkingPlan({ message, route, memories, env })
        : null;
      const reply = await generateReply({
        message,
        memories,
        route,
        thinking,
        env,
      });

      return json({
        success: true,
        route: route.name,
        provider: route.provider,
        model: route.model,
        thinking,
        reply,
        memories: memories.map((memory) => ({
          id: memory.id,
          score: memory.score,
          payload: memory.payload ?? null,
        })),
      }, 200, request, env);
    } catch (error) {
      console.error("dashy-flow-state failed", error);
      return json({
        success: false,
        error: error instanceof Error ? error.message : "Unexpected worker error",
      }, 500, request, env);
    }
  },
};

function pickRoute(message, thinkingEnabled, env) {
  const text = message.toLowerCase();
  const gameMode = ["game mode", "roleplay", "rpg", "story", "adventure"].some((term) => text.includes(term)) || text.startsWith("/game");

  if (gameMode) {
    return { name: "game", provider: "openrouter", model: env.OPENROUTER_MODEL_GAME || env.OPENROUTER_MODEL || "google/gemini-2.5-flash" };
  }

  const coding = ["code", "coding", "javascript", "typescript", "python", "html", "css", "bug", "debug", "function", "worker", "api"].some((term) => text.includes(term));
  if (coding) {
    return { name: thinkingEnabled ? "coding-thinking" : "coding", provider: "groq", model: env.GROQ_MODEL_CODING || "qwen/qwen3.6-27b" };
  }

  const fast = message.length < 60 || /^\s*(hi|hello|hey|yo|thanks|thank you|ok|okay|hmm|lol)\b/i.test(message);
  if (fast) {
    return { name: "fast", provider: "groq", model: env.GROQ_MODEL_FAST || "llama-3.1-8b-instant" };
  }

  return { name: thinkingEnabled ? "reasoning-thinking" : "reasoning", provider: "groq", model: env.GROQ_MODEL_REASONING || "openai/gpt-oss-120b" };
}

function supportsThinking(route) {
  return route.name !== "game";
}

async function makeThinkingPlan({ message, route, memories, env }) {
  if (!env.GEMINI_API_KEY) return { enabled: false, reason: "Thinking is not configured" };

  const prompt = [
    "You are Dashy's planning engine.",
    "Create a brief response plan. Never provide private chain-of-thought.",
    "Return only JSON: {\"summary\":string,\"steps\":string[],\"memoryUse\":string,\"answerStyle\":string}.",
    `Route: ${route.name}`,
    `User message: ${message}`,
    `Relevant memories:\n${formatMemories(memories)}`,
  ].join("\n\n");

  const data = await callGemini(prompt, 500, env);
  if (!data.ok) return { enabled: false, reason: data.error };

  const parsed = safeJsonParse(data.text);
  if (!parsed || typeof parsed !== "object") return { enabled: false, reason: "Thinking model returned invalid JSON" };

  return {
    enabled: true,
    summary: typeof parsed.summary === "string" ? parsed.summary : "",
    steps: Array.isArray(parsed.steps) ? parsed.steps.filter((step) => typeof step === "string").slice(0, 6) : [],
    memoryUse: typeof parsed.memoryUse === "string" ? parsed.memoryUse : "",
    answerStyle: typeof parsed.answerStyle === "string" ? parsed.answerStyle : "",
  };
}

async function generateReply({ message, memories, route, thinking, env }) {
  const messages = [
    { role: "system", content: `You are Dashy, a fast helpful AI assistant. Use supplied memories only when relevant. Do not mention hidden reasoning. Current mode: ${route.name}.` },
    { role: "system", content: `Relevant memories:\n${formatMemories(memories)}` },
    ...(thinking?.enabled && thinking.summary ? [{ role: "system", content: `Response plan summary: ${thinking.summary}\nStyle: ${thinking.answerStyle || "clear and useful"}\nMemory use: ${thinking.memoryUse || "Use relevant details naturally."}` }] : []),
    { role: "user", content: message },
  ];

  if (route.provider === "openrouter") return callOpenRouter(route.model, messages, env);
  return callGroq(route.model, messages, env);
}

async function getEmbedding(text, env) {
  requireBinding(env, "JINA_API_KEY");
  const response = await fetch("https://api.jina.ai/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.JINA_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: env.JINA_MODEL || EMBEDDING_MODEL, input: [text] }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Jina embedding request failed: ${data?.error?.message || response.status}`);
  const embedding = data?.data?.[0]?.embedding;
  if (!Array.isArray(embedding) || embedding.length === 0) throw new Error("Jina returned an empty embedding");
  return embedding;
}

async function searchQdrant(embedding, limit, env) {
  requireBinding(env, "QDRANT_URL");
  requireBinding(env, "QDRANT_API_KEY");
  const response = await fetch(`${stripTrailingSlash(env.QDRANT_URL)}/collections/${encodeURIComponent(COLLECTION)}/points/search`, {
    method: "POST",
    headers: { "api-key": env.QDRANT_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ vector: { name: VECTOR_NAME, vector: embedding }, limit, with_payload: true, with_vector: false }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Qdrant search failed: ${data?.status?.error || data?.error || response.status}`);
  return Array.isArray(data?.result) ? data.result : [];
}

async function callGroq(model, messages, env) {
  requireBinding(env, "GROQ_API_KEY");
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, temperature: 0.7, stream: false }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Groq request failed: ${data?.error?.message || response.status}`);
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) throw new Error("Groq returned an empty reply");
  return reply;
}

async function callOpenRouter(model, messages, env) {
  requireBinding(env, "OPENROUTER_API_KEY");
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY}`, "Content-Type": "application/json", "HTTP-Referer": env.OPENROUTER_SITE || "https://dashy.local", "X-Title": env.OPENROUTER_APP_NAME || "Dashy" },
    body: JSON.stringify({ model, messages, temperature: 0.8, stream: false }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`OpenRouter request failed: ${data?.error?.message || response.status}`);
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) throw new Error("OpenRouter returned an empty reply");
  return reply;
}

async function callGemini(prompt, maxOutputTokens, env) {
  const model = env.GEMINI_THINKING_MODEL || env.GEMINI_MODEL || "gemini-2.5-flash";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens, responseMimeType: "application/json" } }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return { ok: false, error: data?.error?.message || `Gemini request failed (${response.status})` };
  return { ok: true, text: data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "" };
}

function formatMemories(memories) {
  if (!memories.length) return "No relevant memories were found.";
  return memories.map((memory, index) => {
    const payload = memory.payload || {};
    const title = payload.title || payload.source || `Memory ${index + 1}`;
    const text = payload.text || payload.sourceText || JSON.stringify(payload);
    return `${index + 1}. ${title}\n${text}`;
  }).join("\n\n---\n\n");
}

function corsHeaders(request, env) {
  const configured = String(env.ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean);
  const origin = request.headers.get("Origin");
  const allowOrigin = configured.length === 0 ? "*" : configured.includes(origin) ? origin : configured[0];
  return { "Access-Control-Allow-Origin": allowOrigin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
}

function json(payload, status, request, env) { return Response.json(payload, { status, headers: { "Cache-Control": "no-store", ...corsHeaders(request, env) } }); }
function requireBinding(env, name) { if (!env[name]) throw new Error(`Missing ${name}`); }
function cleanText(value) { return String(value || "").replace(/\s+/g, " ").trim(); }
function clampInteger(value, fallback, min, max) { const number = Number(value); return Number.isInteger(number) ? Math.max(min, Math.min(max, number)) : fallback; }
function safeJsonParse(value) { try { return JSON.parse(String(value || "").trim()); } catch { return null; } }
function stripTrailingSlash(value) { return String(value || "").replace(/\/$/, ""); }
