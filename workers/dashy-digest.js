const COLLECTION = "dashy-memory";
const VECTOR_NAME = "dashy";
const EMBEDDING_MODEL = "jina-embeddings-v4";
const DEFAULT_CHUNK_SIZE = 900;
const DEFAULT_CHUNK_OVERLAP = 120;

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    if (request.method !== "POST") return json({ success: false, error: "POST only" }, 405, request, env);

    try {
      const body = await request.json().catch(() => ({}));
      const user = cleanText(body?.user);
      const assistant = cleanText(body?.assistant);
      const titleHint = cleanTitle(body?.title);
      const textHint = cleanText(body?.text);
      const input = [titleHint && `Title hint: ${titleHint}`, user && `User: ${user}`, assistant && `Assistant: ${assistant}`, textHint && `Extra text: ${textHint}`].filter(Boolean).join("\n\n");

      if (!input) return json({ success: false, error: "Provide at least user/assistant or title/text" }, 400, request, env);

      const decision = await decideMemory(input, env);
      if (!decision.remember) return json({ success: true, stored: false, reason: decision.reason || "Not important enough to remember.", title: decision.title || null }, 200, request, env);

      const title = cleanTitle(decision.title || titleHint || "Memory");
      const rawText = cleanText(decision.text || textHint || input);
      const chunks = chunkText(rawText, {
        chunkSize: clampInteger(env.MEMORY_CHUNK_SIZE, DEFAULT_CHUNK_SIZE, 200, 4000),
        overlap: clampInteger(env.MEMORY_CHUNK_OVERLAP, DEFAULT_CHUNK_OVERLAP, 0, 1000),
      });
      if (!chunks.length) throw new Error("No valid text chunks could be created");

      const memoryId = crypto.randomUUID();
      const points = [];
      for (const [chunkIndex, text] of chunks.entries()) {
        const embedding = await getEmbedding(text, env);
        points.push({
          id: `${memoryId}:${chunkIndex}`,
          vector: { [VECTOR_NAME]: embedding },
          payload: {
            type: "memory_chunk", memoryId, chunkIndex, chunkCount: chunks.length, title, text,
            sourceText: rawText, user: user || null, assistant: assistant || null,
            createdAt: new Date().toISOString(), source: "dashy-digest",
            tags: decision.tags, importance: clamp01(decision.importance), summary: decision.summary || null,
          },
        });
      }

      const qdrant = await upsertQdrantPoints(points, env);
      return json({ success: true, stored: true, memoryId, title, chunkCount: chunks.length, embeddingDimensions: points[0].vector[VECTOR_NAME].length, qdrant }, 200, request, env);
    } catch (error) {
      console.error("dashy-digest failed", error);
      return json({ success: false, error: error instanceof Error ? error.message : "Unexpected worker error" }, 500, request, env);
    }
  },
};

async function decideMemory(input, env) {
  requireBinding(env, "GEMINI_API_KEY");
  const prompt = `You are Dashy's memory filter. Save only durable user preferences, project details, system rules, long-term goals, or facts that will help later. Do not save greetings, jokes, temporary tasks, or low-value chat. Return ONLY valid JSON: {"remember":boolean,"title":string,"text":string,"summary":string,"reason":string,"importance":number,"tags":string[]}.\n\nConversation:\n${input}`;
  const data = await callGemini(prompt, 700, env);
  if (!data.ok) throw new Error(data.error);
  const parsed = safeJsonParse(data.text);
  if (!parsed || typeof parsed !== "object") throw new Error("Gemini returned invalid memory JSON");
  return {
    remember: Boolean(parsed.remember), title: typeof parsed.title === "string" ? parsed.title : "",
    text: typeof parsed.text === "string" ? parsed.text : "", summary: typeof parsed.summary === "string" ? parsed.summary : "",
    reason: typeof parsed.reason === "string" ? parsed.reason : "", importance: clamp01(parsed.importance),
    tags: Array.isArray(parsed.tags) ? parsed.tags.filter((tag) => typeof tag === "string").slice(0, 12) : [],
  };
}

async function getEmbedding(text, env) {
  requireBinding(env, "JINA_API_KEY");
  const response = await fetch("https://api.jina.ai/v1/embeddings", { method: "POST", headers: { Authorization: `Bearer ${env.JINA_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: env.JINA_MODEL || EMBEDDING_MODEL, input: [text] }) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Jina embedding request failed: ${data?.error?.message || response.status}`);
  const embedding = data?.data?.[0]?.embedding;
  if (!Array.isArray(embedding) || embedding.length === 0) throw new Error("Jina returned an empty embedding");
  return embedding;
}

async function upsertQdrantPoints(points, env) {
  requireBinding(env, "QDRANT_URL"); requireBinding(env, "QDRANT_API_KEY");
  const response = await fetch(`${stripTrailingSlash(env.QDRANT_URL)}/collections/${encodeURIComponent(COLLECTION)}/points?wait=true`, { method: "PUT", headers: { "api-key": env.QDRANT_API_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ points }) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Qdrant upsert failed: ${data?.status?.error || data?.error || response.status}`);
  return data;
}

async function callGemini(prompt, maxOutputTokens, env) {
  const model = env.GEMINI_MODEL || "gemini-2.5-flash";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens, responseMimeType: "application/json" } }) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return { ok: false, error: data?.error?.message || `Gemini request failed (${response.status})` };
  return { ok: true, text: data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "" };
}

function chunkText(text, { chunkSize, overlap }) {
  const sentences = String(text || "").trim().split(/(?<=[.!?])\s+/).map((sentence) => sentence.trim()).filter(Boolean);
  if (!sentences.length) return [];
  const chunks = []; let current = "";
  for (const sentence of sentences) {
    if (`${current} ${sentence}`.trim().length <= chunkSize) { current = `${current} ${sentence}`.trim(); continue; }
    if (current) chunks.push(current);
    current = sentence;
  }
  if (current) chunks.push(current);
  if (overlap === 0) return chunks;
  return chunks.map((chunk, index) => index === 0 ? chunk : `${chunks[index - 1].slice(-overlap)} ${chunk}`.trim());
}

function corsHeaders(request, env) { const configured = String(env.ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean); const origin = request.headers.get("Origin"); const allowOrigin = configured.length === 0 ? "*" : configured.includes(origin) ? origin : configured[0]; return { "Access-Control-Allow-Origin": allowOrigin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" }; }
function json(payload, status, request, env) { return Response.json(payload, { status, headers: { "Cache-Control": "no-store", ...corsHeaders(request, env) } }); }
function requireBinding(env, name) { if (!env[name]) throw new Error(`Missing ${name}`); }
function cleanTitle(value) { return String(value || "").replace(/\s+/g, " ").trim().slice(0, 120); }
function cleanText(value) { return String(value || "").replace(/```[\s\S]*?```/g, "").replace(/\s+/g, " ").trim(); }
function clampInteger(value, fallback, min, max) { const number = Number(value); return Number.isInteger(number) ? Math.max(min, Math.min(max, number)) : fallback; }
function clamp01(value) { const number = Number(value); return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : 0.5; }
function safeJsonParse(value) { try { return JSON.parse(String(value || "").trim()); } catch { return null; } }
function stripTrailingSlash(value) { return String(value || "").replace(/\/$/, ""); }
