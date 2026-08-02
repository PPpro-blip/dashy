"use client";

import { Sparkles, Code2, Lightbulb, Rocket, ArrowUpRight } from "lucide-react";

const SUGGESTIONS = [
  {
    icon: Sparkles,
    title: "Create AI art",
    desc: "A cyberpunk cat in neon rain",
    prompt: "Generate an image of a cyberpunk cat in neon rain",
  },
  {
    icon: Code2,
    title: "Write code",
    desc: "Build a Python web scraper",
    prompt: "Write a complete Python web scraper with error handling and comments",
  },
  {
    icon: Lightbulb,
    title: "Learn something",
    desc: "Explain quantum entanglement simply",
    prompt: "Explain quantum entanglement like I am 10 years old",
  },
  {
    icon: Rocket,
    title: "Get productive",
    desc: "Plan a startup pitch deck",
    prompt: "Help me plan a startup pitch deck with key sections",
  },
];

export function EmptyState({ onSuggestion }: { onSuggestion: (prompt: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-500 shadow-lg shadow-cyan-500/20">
        <Sparkles className="h-8 w-8 text-white" />
      </div>

      <h1 className="text-2xl font-bold tracking-tight">
        How can I help you <span className="text-gradient">today?</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Ask me anything, generate images, write code, or explore ideas
      </p>

      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.title}
            onClick={() => onSuggestion(s.prompt)}
            className="group flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-left transition-all hover:border-cyan-500/30 hover:bg-white/[0.04] hover:shadow-lg hover:shadow-cyan-500/5"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <s.icon className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{s.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{s.desc}</p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground/40 transition-colors group-hover:text-cyan-400" />
          </button>
        ))}
      </div>

      <p className="mt-8 text-xs text-muted-foreground/60">
        Press <kbd className="rounded border border-white/[0.08] px-1.5 py-0.5">/</kbd> to focus input
      </p>
    </div>
  );
}