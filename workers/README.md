# Dashy Cloudflare Workers

Deploy `dashy-flow-state.js` as the `dashy-flow-state` Worker and `dashy-digest.js` as `dashy-digest`.

Set these Cloudflare Worker secrets/bindings in both Workers as applicable:

- `JINA_API_KEY`
- `QDRANT_URL`
- `QDRANT_API_KEY`
- `GROQ_API_KEY` (flow-state only)
- `OPENROUTER_API_KEY` (flow-state only, for Game Mode)
- `GEMINI_API_KEY`
- `ALLOWED_ORIGINS` — comma-separated Vercel origins, for example `https://your-project.vercel.app`

Optional bindings are `JINA_MODEL`, `GEMINI_MODEL`, `GEMINI_THINKING_MODEL`, `GROQ_MODEL_FAST`, `GROQ_MODEL_CODING`, `GROQ_MODEL_REASONING`, `OPENROUTER_MODEL`, `OPENROUTER_MODEL_GAME`, `OPENROUTER_SITE`, `OPENROUTER_APP_NAME`, `MEMORY_CHUNK_SIZE`, and `MEMORY_CHUNK_OVERLAP`.

The source defaults CORS to `*` while `ALLOWED_ORIGINS` is unset. Set it before production to limit browser access to your site.
