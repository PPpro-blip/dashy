// Chat types
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  sources?: Source[];
  memoryHits?: MemoryHit[];
  agentSteps?: AgentStep[];
}

export interface Source {
  id: string;
  title: string;
  url?: string;
  snippet: string;
  score: number;
}

export interface MemoryHit {
  id: string;
  content: string;
  timestamp: Date;
  importance: number;
  projectId?: string;
}

export interface AgentStep {
  id: string;
  action: string;
  thought: string;
  result?: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
}

// Chat session
export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  projectId?: string;
}

// Project types
export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
  chatIds: string[];
}

// Knowledge types
export interface KnowledgeChunk {
  id: string;
  content: string;
  source: string;
  collection: string;
  embedding?: number[];
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface KnowledgeCollection {
  id: string;
  name: string;
  description: string;
  chunkCount: number;
  createdAt: Date;
}

// Memory types
export interface Memory {
  id: string;
  content: string;
  embedding?: number[];
  importance: number;
  projectId?: string;
  tags: string[];
  createdAt: Date;
  lastAccessed?: Date;
}

// Agent types
export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  capabilities: string[];
  status: 'idle' | 'thinking' | 'working' | 'error';
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
}

// Voice types
export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';
export type VoicePreset = 'calm' | 'deep' | 'bright' | 'fast' | 'narrator' | 'assistant' | 'game';

export interface VoiceSettings {
  preset: VoicePreset;
  rate: number;
  pitch: number;
  volume: number;
}

// Model types
export interface AIModel {
  id: string;
  name: string;
  provider: 'groq' | 'openrouter' | 'openai' | 'anthropic';
  status: 'available' | 'busy' | 'offline';
}

// App state types
export interface AppState {
  currentPage: string;
  sidebarCollapsed: boolean;
  rightDrawerOpen: boolean;
  theme: 'dark' | 'light';
  voiceState: VoiceState;
  currentModel: AIModel;
  voiceSettings: VoiceSettings;
}

// Settings types
export interface UserSettings {
  theme: 'dark' | 'light';
  modelId: string;
  voiceSettings: VoiceSettings;
  autoSaveMemory: boolean;
  memoryDecay: boolean;
  compactMode: boolean;
}
