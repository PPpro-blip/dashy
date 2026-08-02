"use client";

import { useCallback, useState } from "react";
import { storeMemory } from "@/services/memory";
import type { RetrievedMemory } from "@/types";

export function useMemory() {
  const [memories, setMemories] = useState<RetrievedMemory[]>([]);
  const [query, setQuery] = useState("");

  const setRetrievedMemories = useCallback((mems: RetrievedMemory[]) => {
    setMemories(mems);
  }, []);

  const add = useCallback(
    async (content: string, assistantReply?: string) => {
      const result = await storeMemory(content, assistantReply || "", content.slice(0, 60));
      return result;
    },
    []
  );

  const search = useCallback((q: string) => {
    setQuery(q);
  }, []);

  const filtered = query
    ? memories.filter(
        (m) =>
          m.payload?.title?.toLowerCase().includes(query.toLowerCase()) ||
          m.payload?.text?.toLowerCase().includes(query.toLowerCase())
      )
    : memories;

  return {
    memories: filtered,
    query,
    add,
    search,
    setRetrievedMemories,
  };
}