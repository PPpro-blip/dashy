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

  const persist = useCallback((updater: (previous: Chat[]) => Chat[]) => {
    setChats((previous) => {
      const next = updater(previous);
      storage.setChats(next);
      return next;
    });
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
    persist((previous) => [chat, ...previous]);
    setCurrentChatId(chat.id);
    setSources([]);
    setRetrievedMemories([]);
    setAgentSteps([]);
    return chat.id;
  }, [persist]);

  const selectChat = useCallback((id: string) => {
    setCurrentChatId(id);
    setSources([]);
    setRetrievedMemories([]);
    setAgentSteps([]);
  }, []);

  const deleteChat = useCallback(
    (id: string) => {
      persist((previous) => previous.filter((c) => c.id !== id));
      if (currentChatId === id) setCurrentChatId(null);
    },
    [currentChatId, persist]
  );

  const togglePin = useCallback(
    (id: string) => {
      persist((previous) =>
        previous.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
      );
    },
    [persist]
  );

  const updateMessage = useCallback(
    (chatId: string, messageId: string, patch: Partial<ChatMessage>) => {
      persist((prev) =>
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
      const timeoutId = window.setTimeout(() => controller.abort(), 60_000);

      try {
        // Image generation path (SpeedGen)
        const imagePrompt = extractImagePrompt(content);
        if (imagePrompt) {
          setThinking("planning");
          await delay(300);
          if (controller.signal.aborted) return;
          const url = generateImageUrl(imagePrompt, "dash-allround");
          updateMessage(chatId, assistantMsg.id, {
            imageUrl: url,
            imagePrompt,
            imageLoading: true,
          });
          await delay(800);
          if (controller.signal.aborted) return;
          persist((previous) =>
            previous.map((chat) =>
              chat.id === chatId
                ? {
                    ...chat,
                    messages: chat.messages.map((message) =>
                      message.id === assistantMsg.id
                        ? {
                            ...message,
                            imageLoading: false,
                            content: `Generated image: **${imagePrompt}**`,
                          }
                        : message
                    ),
                  }
                : chat
            )
          );
          setThinking(null);
          setIsResponding(false);
          return;
        }

        // Thinking Mode progress states (never expose internal reasoning)
        // 🧠 Thinking...
        setThinking("planning");
        await delay(300);
        if (controller.signal.aborted) return;
        // 📚 Searching Memory...
        setThinking("retrieving");
        await delay(300);
        if (controller.signal.aborted) return;
        // ✨ Generating...
        setThinking("preparing");

        // Call dashy-flow-state worker
        const response = await sendMessageToWorker({
          message: content,
          thinking: thinkingEnabled,
          memoryLimit: 5,
          signal: controller.signal,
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
        persist((prev) =>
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
      } finally {
        window.clearTimeout(timeoutId);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [currentChatId, isResponding, newChat, persist, updateMessage]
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
