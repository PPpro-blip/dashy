"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { storage } from "@/lib/storage";
import { generateId } from "@/lib/utils";
import {
  sendMessageToWorker,
  memoriesToSources,
  generateImageUrl,
  extractImagePrompt,
} from "@/services/worker";
import { storeMemory } from "@/services/memory";
import type {
  Attachment,
  Chat,
  ChatMessage,
  RetrievedMemory,
  Source,
  ThinkingPhase,
} from "@/types";

export function useChat() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isResponding, setIsResponding] = useState(false);
  const [thinking, setThinking] = useState<ThinkingPhase | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [retrievedMemories, setRetrievedMemories] = useState<RetrievedMemory[]>([]);
  const [agentSteps, setAgentSteps] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setChats(storage.getChats());
  }, []);

  const persist = useCallback((next: Chat[]) => {
    setChats(next);
    storage.setChats(next);
  }, []);

  const currentChat = chats.find((c) => c.id === currentChatId) ?? null;

  const newChat = useCallback(() => {
    const chat: Chat = {
      id: generateId("chat"),
      title: "New Chat",
      messages: [],
      pinned: false,
      createdAt: Date.now(),
    };
    persist([chat, ...chats]);
    setCurrentChatId(chat.id);
    setSources([]);
    setRetrievedMemories([]);
    setAgentSteps([]);
    return chat.id;
  }, [chats, persist]);

  const selectChat = useCallback((id: string) => {
    setCurrentChatId(id);
    setSources([]);
    setRetrievedMemories([]);
    setAgentSteps([]);
  }, []);

  const deleteChat = useCallback(
    (id: string) => {
      persist(chats.filter((c) => c.id !== id));
      if (currentChatId === id) setCurrentChatId(null);
    },
    [chats, currentChatId, persist]
  );

  const togglePin = useCallback(
    (id: string) => {
      persist(
        chats.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
      );
    },
    [chats, persist]
  );

  const updateMessage = useCallback(
    (chatId: string, messageId: string, patch: Partial<ChatMessage>) => {
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId ? { ...m, ...patch } : m
                ),
              }
            : c
        )
      );
    },
    []
  );

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    setIsResponding(false);
    setThinking(null);
  }, []);

  const sendMessage = useCallback(
    async (
      content: string,
      attachments: Attachment[],
      thinkingEnabled: boolean
    ) => {
      if (!content.trim() && attachments.length === 0) return;
      if (isResponding) return;

      let chatId = currentChatId;
      if (!chatId) {
        chatId = newChat();
      }

      const userMsg: ChatMessage = {
        id: generateId("msg"),
        role: "user",
        content,
        timestamp: Date.now(),
        attachments,
      };

      const assistantMsg: ChatMessage = {
        id: generateId("msg"),
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                title: c.title === "New Chat" ? content.slice(0, 40) : c.title,
                messages: [...c.messages, userMsg, assistantMsg],
              }
            : c
        )
      );

      setIsResponding(true);
      setSources([]);
      setRetrievedMemories([]);
      setAgentSteps([]);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        // Image generation path (SpeedGen)
        const imagePrompt = extractImagePrompt(content);
        if (imagePrompt) {
          setThinking("planning");
          await delay(300);
          const url = generateImageUrl(imagePrompt, "dash-allround");
          updateMessage(chatId, assistantMsg.id, {
            imageUrl: url,
            imagePrompt,
            imageLoading: true,
          });
          await delay(800);
          updateMessage(chatId, assistantMsg.id, {
            imageLoading: false,
            content: `Generated image: **${imagePrompt}**`,
          });
          setThinking(null);
          setIsResponding(false);
          return;
        }

        // Thinking Mode progress states (never expose internal reasoning)
        // 🧠 Thinking...
        setThinking("planning");
        await delay(300);
        // 📚 Searching Memory...
        setThinking("retrieving");
        await delay(300);
        // ✨ Generating...
        setThinking("preparing");

        // Call dashy-flow-state worker
        const response = await sendMessageToWorker({
          message: content,
          thinking: thinkingEnabled,
          memoryLimit: 5,
        });

        if (controller.signal.aborted) return;

        // Show retrieved memories in right sidebar
        if (response.memories?.length) {
          setRetrievedMemories(response.memories);
          setSources(memoriesToSources(response.memories));
        }

        // Show thinking steps (high-level plan, not raw reasoning)
        if (response.thinking?.enabled && response.thinking.steps?.length) {
          setAgentSteps(response.thinking.steps);
        }

        // Update model badge with the route the worker chose
        const modelLabel = response.route
          ? `DASH-${response.route.charAt(0).toUpperCase() + response.route.slice(1)}`
          : "DASH";

        // Stream the reply word-by-word for UX
        const reply = response.reply || "";
        const words = reply.split(" ");
        let streamed = "";
        for (let i = 0; i < words.length; i++) {
          if (controller.signal.aborted) break;
          streamed += (i > 0 ? " " : "") + words[i];
          updateMessage(chatId, assistantMsg.id, {
            content: streamed,
            modelUsed: modelLabel,
          });
          await delay(12);
        }

        // Persist the chat with the final message
        setChats((prev) =>
          prev.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsg.id
                      ? { ...m, content: reply, modelUsed: modelLabel }
                      : m
                  ),
                }
              : c
          )
        );
        storage.setChats(
          chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  title:
                    c.title === "New Chat" ? content.slice(0, 40) : c.title,
                  messages: [
                    ...c.messages.filter((m) => m.id !== assistantMsg.id),
                    {
                      ...assistantMsg,
                      content: reply,
                      modelUsed: modelLabel,
                    },
                  ],
                }
              : c
          )
        );

        // Send to dashy-digest for memory storage (non-blocking)
        storeMemory(content, reply, content.slice(0, 60));

        setThinking(null);
        setIsResponding(false);
      } catch (err) {
        if (controller.signal.aborted) {
          updateMessage(chatId, assistantMsg.id, {
            content: "⏹ Generation stopped.",
          });
        } else {
          updateMessage(chatId, assistantMsg.id, {
            content: `**Something went wrong:** ${
              err instanceof Error ? err.message : "Unknown error"
            }\n\n**Try:**\n- Check your internet connection\n- Try again\n- Start a new chat`,
          });
        }
        setThinking(null);
        setIsResponding(false);
      }
    },
    [chats, currentChatId, isResponding, newChat, updateMessage]
  );

  return {
    chats,
    currentChat,
    currentChatId,
    isResponding,
    thinking,
    sources,
    retrievedMemories,
    agentSteps,
    newChat,
    selectChat,
    deleteChat,
    togglePin,
    sendMessage,
    stopGeneration,
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}