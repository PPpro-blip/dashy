import type { Chat, MemoryItem, Project, Settings, User } from "@/types";
import { DEFAULT_SETTINGS } from "@/lib/settings";

const KEYS = {
  chats: "dashy_chats",
  memories: "dashy_memories",
  projects: "dashy_projects",
  settings: "dashy_settings",
  user: "dashy_user",
  username: (email: string) => `dashy_username_${email}`,
  knowledge: "dashy_knowledge",
};

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable
  }
}

export const storage = {
  getChats: () => safeGet<Chat[]>(KEYS.chats, []),
  setChats: (chats: Chat[]) => safeSet(KEYS.chats, chats),

  getMemories: () => safeGet<MemoryItem[]>(KEYS.memories, []),
  setMemories: (memories: MemoryItem[]) => safeSet(KEYS.memories, memories),

  getProjects: () => safeGet<Project[]>(KEYS.projects, []),
  setProjects: (projects: Project[]) => safeSet(KEYS.projects, projects),

  getSettings: () => safeGet<Settings>(KEYS.settings, DEFAULT_SETTINGS),
  setSettings: (settings: Settings) => safeSet(KEYS.settings, settings),

  getUser: () => safeGet<User | null>(KEYS.user, null),
  setUser: (user: User | null) => safeSet(KEYS.user, user),

  getUsername: (email: string) =>
    safeGet<string | null>(KEYS.username(email), null),
  setUsername: (email: string, name: string) =>
    safeSet(KEYS.username(email), name),

  getKnowledge: () => safeGet<import("@/types").KnowledgeItem[]>(KEYS.knowledge, []),
  setKnowledge: (items: import("@/types").KnowledgeItem[]) =>
    safeSet(KEYS.knowledge, items),
};