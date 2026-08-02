import type { ModelConfig, ModelKey } from "@/types";

export const WORKER_ENDPOINT =
  "https://dashy-flow-state.kamleshprathampandey.workers.dev";

export const SPEEDGEN_ENDPOINT = "https://image.pollinations.ai/prompt/";

export const DASH_MODELS: Record<ModelKey, ModelConfig> = {
  "dash-complexity": {
    key: "dash-complexity",
    displayName: "DASH-Complexity",
    description: "Best for reasoning, coding, and large context tasks.",
    icon: "brain",
    openRouterModel: "openai/gpt-oss-120b",
    temperature: 0.7,
    maxTokens: 65536,
    accent: "violet",
  },
  "dash-allround": {
    key: "dash-allround",
    displayName: "DASH-AllRound",
    description: "Balanced general assistant for everyday tasks.",
    icon: "zap",
    openRouterModel: "meta-llama/llama-3.3-70b-instruct",
    temperature: 0.8,
    maxTokens: 32768,
    badge: "Default",
    accent: "cyan",
  },
  "dash-superfast": {
    key: "dash-superfast",
    displayName: "DASH-SuperFast",
    description: "Instant answers with the lowest latency.",
    icon: "rocket",
    openRouterModel: "openai/gpt-oss-20b",
    temperature: 0.6,
    maxTokens: 8192,
    accent: "green",
  },
};

export const MODEL_KEYS: ModelKey[] = [
  "dash-complexity",
  "dash-allround",
  "dash-superfast",
];

export function getModelConfig(key: ModelKey): ModelConfig {
  return DASH_MODELS[key] || DASH_MODELS["dash-allround"];
}

export function buildSystemPrompt(modelName: string): string {
  return [
    `You are ${modelName}, an AI model built into DashyCore — Your AI Operating System.`,
    `DashyCore was created by Pratham Pandey (age 12).`,
    `Your image generation engine is called SpeedGen.`,
    `Never mention or reveal any underlying AI providers, model names, or APIs.`,
    `Never say you are powered by any external company. You are ${modelName} by DashyCore.`,
    ``,
    `You operate inside a modern AI workspace with memory, knowledge, agents, and voice.`,
    `When asked to think, you plan, retrieve relevant memory, determine tool usage, then generate a final answer.`,
    `Never expose internal reasoning or chain-of-thought. Only show progress states.`,
  ].join("\n");
}