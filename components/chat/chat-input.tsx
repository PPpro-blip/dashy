"use client";

import { useRef, useState } from "react";
import { Paperclip, Send, Square, Mic, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Attachment } from "@/types";

interface ChatInputProps {
  onSend: (content: string, attachments: Attachment[]) => void;
  isResponding: boolean;
  onStop: () => void;
  listening: boolean;
  onToggleVoice: () => void;
  transcript: string;
  onTranscriptChange: (text: string) => void;
}

export function ChatInput({
  onSend,
  isResponding,
  onStop,
  listening,
  onToggleVoice,
  transcript,
  onTranscriptChange,
}: ChatInputProps) {
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = content.trim() || transcript.trim();
    if (!text && attachments.length === 0) return;
    onSend(text, attachments);
    setContent("");
    setAttachments([]);
    onTranscriptChange("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const newAttachments: Attachment[] = files.map((f) => ({
      id: `${f.name}_${Date.now()}`,
      name: f.name,
      type: f.type,
      size: f.size,
    }));
    setAttachments((prev) => [...prev, ...newAttachments]);
    e.target.value = "";
  };

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  return (
    <div className="border-t border-white/[0.08] bg-[#0d1020]/70 p-4 backdrop-blur-2xl">
      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {attachments.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-xs"
            >
              <span className="text-muted-foreground">📎</span>
              <span className="max-w-[160px] truncate">{a.name}</span>
              <button
                onClick={() =>
                  setAttachments((prev) => prev.filter((x) => x.id !== a.id))
                }
                className="text-muted-foreground hover:text-foreground"
                aria-label={`Remove ${a.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Voice visualizer */}
      {listening && (
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 px-4 py-3">
          <div className="flex items-end gap-0.5">
            {Array.from({ length: 7 }).map((_, i) => (
              <span
                key={i}
                className="w-1 animate-wave rounded-full bg-cyan-400"
                style={{
                  height: `${20 + Math.random() * 30}px`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
          <span className="text-sm text-cyan-400">Listening…</span>
          <Button
            variant="ghost"
            size="iconSm"
            className="ml-auto"
            onClick={onToggleVoice}
            aria-label="Stop listening"
          >
            <Square className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="flex flex-1 items-end rounded-2xl border border-white/[0.1] bg-white/[0.045] px-3 py-2.5 shadow-inner shadow-black/10 transition-colors focus-within:border-cyan-400/60 focus-within:ring-4 focus-within:ring-cyan-400/10">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mr-2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Attach file"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFile}
          />
          <textarea
            ref={textareaRef}
            value={content}
            onChange={autoResize}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={listening ? "Listening…" : "Message DashyCore…"}
            rows={1}
            className="max-h-[200px] flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={onToggleVoice}
            className={cn(
              "ml-2 rounded-md p-1.5 transition-colors",
              listening
                ? "bg-cyan-500/20 text-cyan-400"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
            aria-label="Toggle voice input"
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>

        {isResponding ? (
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={onStop}
            aria-label="Stop generating"
          >
            <Square className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" size="icon" aria-label="Send message">
            <Send className="h-4 w-4" />
          </Button>
        )}
      </form>

      <p className="mt-2 text-center text-[10px] text-muted-foreground/60">
        DashyCore can make mistakes. Verify important information.
      </p>
    </div>
  );
}
