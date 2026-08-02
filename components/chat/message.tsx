"use client";

import { memo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User, Brain, Database, ListChecks, Sparkles, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { ChatMessage, ThinkingPhase } from "@/types";

const THINKING_LABELS: Record<ThinkingPhase, { label: string; icon: typeof Brain }> = {
  planning: { label: "Planning…", icon: Brain },
  retrieving: { label: "Searching Memory…", icon: Database },
  tools: { label: "Determining Tool Usage…", icon: ListChecks },
  preparing: { label: "Preparing Answer…", icon: Sparkles },
};

export const Message = memo(function Message({
  message,
  thinking,
}: {
  message: ChatMessage;
  thinking?: ThinkingPhase | null;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const copyContent = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "group flex w-full gap-3 px-4 py-4 animate-fade-up",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-violet-500">
          <Bot className="h-4 w-4 text-white" />
        </div>
      )}

      <div className={cn("max-w-[85%] space-y-2", isUser && "flex flex-col items-end")}>
        {/* Model badge */}
        {!isUser && message.modelUsed && (
          <div className="flex items-center gap-2">
            <Badge variant="cyan" className="text-[10px]">
              {message.modelUsed}
            </Badge>
          </div>
        )}

        {/* Thinking indicator */}
        {!isUser && thinking && (
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
            {(() => {
              const info = THINKING_LABELS[thinking];
              const Icon = info.icon;
              return (
                <>
                  <Icon className="h-4 w-4 animate-pulse text-cyan-400" />
                  <span className="text-sm text-muted-foreground">
                    🧠 {info.label}
                  </span>
                </>
              );
            })()}
          </div>
        )}

        {/* Content */}
        {!isUser && message.content && (
          <div className="relative rounded-2xl rounded-tl-sm border border-white/[0.06] bg-white/[0.02] px-4 py-3">
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
            {message.content && !message.imageUrl && (
              <button
                onClick={copyContent}
                className="absolute right-2 top-2 rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                aria-label="Copy response"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Image generation */}
        {!isUser && message.imageUrl && (
          <div className="overflow-hidden rounded-2xl border border-white/[0.06]">
            {message.imageLoading ? (
              <div className="flex h-64 w-64 items-center justify-center bg-white/[0.02]">
                <div className="shimmer h-48 w-48 rounded-xl" />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={message.imageUrl}
                alt={message.imagePrompt ?? "Generated image"}
                className="h-auto w-64 object-cover"
              />
            )}
          </div>
        )}

        {/* User message */}
        {isUser && (
          <div className="rounded-2xl rounded-tr-sm bg-primary/15 px-4 py-3 text-sm">
            {message.content}
            {message.attachments && message.attachments.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {message.attachments.map((a) => (
                  <span
                    key={a.id}
                    className="rounded-md bg-white/[0.06] px-2 py-1 text-xs text-muted-foreground"
                  >
                    📎 {a.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-500">
          <User className="h-4 w-4 text-white" />
        </div>
      )}
    </div>
  );
});