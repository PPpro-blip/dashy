"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const voice = useVoice({
    enabled: settings.voiceEnabled,
    ttsEnabled: settings.ttsEnabled,
    ttsVoice: settings.ttsVoice,
    speechRate: settings.speechRate,
    onTranscript: setTranscript,
  });
  const messages = chat.currentChat?.messages ?? [];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, chat.thinking]);

  const send = (content: string, attachments: Attachment[]) => {
    chat.sendMessage(content, attachments, true);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-3">
        <div>
          <p className="page-eyebrow">Workspace</p>
          <h1 className="text-lg font-semibold tracking-tight">New conversation</h1>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/5 px-3 py-1.5 text-xs text-cyan-200">
          <Sparkles className="h-3.5 w-3.5" /> AI ready
        </div>
      </div>
      <ScrollArea viewportRef={scrollRef} className="flex-1">
        {messages.length === 0 ? (
          <EmptyState onSuggestion={(prompt) => chat.sendMessage(prompt, [], true)} />
        ) : (
          <div className="mx-auto max-w-4xl">{messages.map((message, index) => (
            <Message key={message.id} message={message} thinking={index === messages.length - 1 && message.role === "assistant" ? chat.thinking : null} />
          ))}</div>
        )}
      </ScrollArea>
      <ChatInput onSend={send} isResponding={chat.isResponding} onStop={chat.stopGeneration} listening={voice.state.listening} onToggleVoice={voice.toggleListening} transcript={transcript} onTranscriptChange={setTranscript} />
    </div>
  );
}
