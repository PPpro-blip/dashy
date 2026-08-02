export type ModelKey = "dash-complexity" | "dash-allround" | "dash-superfast";

export interface ModelConfig {
  key: ModelKey;
  displayName: string;
  description: string;
  icon: "brain" | "zap" | "rocket";
  openRouterModel: string;
  temperature: number;
  maxTokens: number;
  badge?: string;
  accent: "violet" | "cyan" | "green";
}

export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  modelUsed?: string;
  timestamp: number;
  attachments?: Attachment[];
  thinking?: ThinkingState;
  sources?: Source[];
  imageUrl?: string;
  imagePrompt?: string;
  imageLoading?: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl?: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: ChatMessage[];
  pinned: boolean;
  createdAt: number;
  projectId?: string;
}

export type ThinkingPhase = "planning" | "retrieving" | "tools" | "preparing";

export interface ThinkingState {
  active: boolean;
  phase: ThinkingPhase;
  startedAt: number;
}

export interface Source {
  id: string;
  title: string;
  snippet: string;
  score: number;
  type: "memory" | "knowledge" | "web";
}

/** Memory retrieved from Qdrant via dashy-flow-state */
export interface RetrievedMemory {
  id: string;
  score: number;
  payload: {
    type?: string;
    memoryId?: string;
    chunkIndex?: number;
    chunkCount?: number;
    title?: string;
    text?: string;
    sourceText?: string;
    user?: string | null;
    assistant?: string | null;
    createdAt?: string;
    source?: string;
    tags?: string[];
    importance?: number;
    summary?: string | null;
  } | null;
}

/** Thinking plan returned by dashy-flow-state (Gemini) */
export interface ThinkingPlan {
  enabled: boolean;
  reason?: string;
  summary?: string;
  steps?: string[];
  toolHints?: string[];
  memoryUse?: string;
  answerStyle?: string;
  raw?: string;
}

/** Response from dashy-flow-state worker */
export interface FlowStateResponse {
  success: boolean;
  route?: string;
  provider?: string;
  model?: string;
  thinkingEnabled?: boolean;
  thinking?: ThinkingPlan | null;
  reply?: string;
  memories?: RetrievedMemory[];
  error?: string;
}

/** Response from dashy-digest worker */
export interface DigestResponse {
  success: boolean;
  stored?: boolean;
  reason?: string;
  title?: string | null;
  memoryId?: string;
  chunkCount?: number;
  embeddingDimensions?: number;
  error?: string;
}

export interface User {
  name: string;
  email: string;
  avatar: string;
  uid?: string;
  photoURL?: string;
}

export type Theme = "dark" | "light" | "midnight" | "cyber" | "nord" | "glass";

export type FontSize = "small" | "medium" | "large";

export interface Settings {
  theme: Theme;
  fontSize: FontSize;
  defaultModel: ModelKey;
  enterToSend: boolean;
  streaming: boolean;
  voiceEnabled: boolean;
  ttsEnabled: boolean;
  ttsVoice: string;
  speechRate: number;
}

export interface MemoryItem {
  id: string;
  content: string;
  importance: number;
  tags: string[];
  projectId?: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  source?: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  type: "pdf" | "markdown" | "txt" | "website";
  size: number;
  chunks: number;
  createdAt: number;
  status: "processing" | "ready" | "failed";
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: number;
  updatedAt: number;
  chatCount: number;
  memoryCount: number;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: "available" | "coming-soon";
  capabilities: string[];
}

export interface VoiceState {
  listening: boolean;
  speaking: boolean;
  muted: boolean;
  handsFree: boolean;
  voiceId: string;
  level: number;
}

export interface ThinkingProgress {
  phase: ThinkingPhase;
  label: string;
  icon: string;
}