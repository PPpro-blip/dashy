"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "@/hooks/use-chat";
import { useSettings } from "@/hooks/use-settings";
import { useVoice } from "@/hooks/use-voice";
import { Message } from "@/components/chat/message";
import { ChatInput } from "@/components/chat/chat-input";
import { EmptyState } from "@/components/chat/empty-state";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Attachment } from "@/types";

export default function ChatPage() {
  const chat = useChat();
  const { settings } = useSettings();
  const [transcript, setTranscript] = useState("");
  const [thinkingEnabled, setThinkingEnabled] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const voice = useVoice({
    enabled: settings.voiceEnabled,
    ttsEnabled: settings.ttsEnabled,
    ttsVoice: settings.ttsVoice,
    speechRate: settings.speechRate,
    onTranscript: (text) => setTranscript(text),
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat.currentChat?.messages, chat.thinking]);

  const handleSend = (content: string, attachments: Attachment[]) => {
    chat.sendMessage(content, attachments, thinkingEnabled);
  };

  const messages = chat.currentChat?.messages ?? [];

  return (
    <div className="flex h-full flex-col">
      <ScrollArea viewportRef={scrollRef} className="flex-1">
        {messages.length === 0 ? (
          <EmptyState onSuggestion={(p) => chat.sendMessage(p, [], thinkingEnabled)} />
        ) : (
          <div className="mx-auto max-w-3xl">
            {messages.map((m, i) => (
              <Message
                key={m.id}
                message={m}
                thinking={
                  i === messages.length - 1 && m.role === "assistant"
                    ? chat.thinking
                    : null
                }
              />
            ))}
          </div>
        )}
      </ScrollArea>

      <ChatInput
        onSend={handleSend}
        isResponding={chat.isResponding}
        onStop={chat.stopGeneration}
        listening={voice.state.listening}
        onToggleVoice={voice.toggleListening}
        transcript={transcript}
        onTranscriptChange={setTranscript}
      />
    </div>
  );
}