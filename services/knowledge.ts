import { storage } from "@/lib/storage";
import { generateId } from "@/lib/utils";
import type { KnowledgeItem } from "@/types";

export function getKnowledgeItems(): KnowledgeItem[] {
  return storage.getKnowledge();
}

export function addKnowledgeItem(
  title: string,
  type: KnowledgeItem["type"],
  size: number
): KnowledgeItem {
  const items = storage.getKnowledge();
  const item: KnowledgeItem = {
    id: generateId("know"),
    title,
    type,
    size,
    chunks: 0,
    createdAt: Date.now(),
    status: "processing",
  };
  storage.setKnowledge([item, ...items]);

  // Simulate chunking/embedding pipeline
  setTimeout(() => {
    const current = storage.getKnowledge();
    const idx = current.findIndex((k) => k.id === item.id);
    if (idx === -1) return;
    current[idx] = {
      ...current[idx],
      status: "ready",
      chunks: Math.max(1, Math.ceil(size / 2000)),
    };
    storage.setKnowledge(current);
  }, 1500);

  return item;
}

export function deleteKnowledgeItem(id: string): void {
  storage.setKnowledge(storage.getKnowledge().filter((k) => k.id !== id));
}

export function getKnowledgeStats() {
  const items = storage.getKnowledge();
  return {
    total: items.length,
    ready: items.filter((i) => i.status === "ready").length,
    processing: items.filter((i) => i.status === "processing").length,
    totalChunks: items.reduce((acc, i) => acc + i.chunks, 0),
  };
}