"use client";

import { useState } from "react";
import {
  ChevronDown,
  Brain,
  Zap,
  Rocket,
  Mic,
  PanelRight,
  Search,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DASH_MODELS, MODEL_KEYS } from "@/lib/models";
import type { ModelKey, User } from "@/types";

interface TopbarProps {
  title: string;
  breadcrumb: string;
  model: ModelKey;
  onModelChange: (model: ModelKey) => void;
  thinking: boolean;
  onThinkingToggle: () => void;
  onVoiceClick: () => void;
  onDrawerToggle: () => void;
  user: User | null;
}

const MODEL_ICONS = {
  brain: Brain,
  zap: Zap,
  rocket: Rocket,
};

export function Topbar({
  title,
  breadcrumb,
  model,
  onModelChange,
  thinking,
  onThinkingToggle,
  onVoiceClick,
  onDrawerToggle,
  user,
}: TopbarProps) {
  const [open, setOpen] = useState(false);
  const current = DASH_MODELS[model];
  const Icon = MODEL_ICONS[current.icon];

  return (
    <header className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/[0.08] bg-[#0d1020]/55 px-5 backdrop-blur-2xl">
      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">{breadcrumb}</span>
        <ChevronDown className="h-3 w-3 rotate-[-90deg] text-muted-foreground/50" />
        <h2 className="truncate text-base font-semibold tracking-tight">{title}</h2>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Search */}
        <Button variant="ghost" size="iconSm" aria-label="Search">
          <Search className="h-4 w-4" />
        </Button>

        {/* Model Selector */}
        <div className="relative">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setOpen((v) => !v)}
          >
            <Icon className="h-3.5 w-3.5 text-cyan-400" />
            <span>{current.displayName}</span>
            <ChevronDown className="h-3 w-3 opacity-50" />
          </Button>

          {open && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-white/[0.08] bg-card p-2 shadow-2xl animate-scale-in">
                {MODEL_KEYS.map((key) => {
                  const m = DASH_MODELS[key];
                  const MIcon = MODEL_ICONS[m.icon];
                  const active = key === model;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        onModelChange(key);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                        active ? "bg-primary/10" : "hover:bg-accent"
                      )}
                    >
                      <MIcon
                        className={cn(
                          "h-4 w-4",
                          m.accent === "violet" && "text-violet-400",
                          m.accent === "cyan" && "text-cyan-400",
                          m.accent === "green" && "text-emerald-400"
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{m.displayName}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {m.description}
                        </p>
                      </div>
                      {m.badge && <Badge variant="cyan">{m.badge}</Badge>}
                      {active && <Check className="h-4 w-4 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Thinking Toggle */}
        <Button
          variant={thinking ? "cyan" : "ghost"}
          size="iconSm"
          onClick={onThinkingToggle}
          title="Thinking Mode"
          aria-label="Toggle thinking mode"
        >
          <Brain className={cn("h-4 w-4", thinking && "animate-pulse")} />
        </Button>

        {/* Voice */}
        <Button
          variant="ghost"
          size="iconSm"
          onClick={onVoiceClick}
          title="Voice"
          aria-label="Voice"
        >
          <Mic className="h-4 w-4" />
        </Button>

        {/* Drawer */}
        <Button
          variant="ghost"
          size="iconSm"
          onClick={onDrawerToggle}
          title="Context panel"
          aria-label="Toggle context panel"
        >
          <PanelRight className="h-4 w-4" />
        </Button>

        {/* Profile */}
        {user && (
          <div className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 text-xs font-semibold text-white">
            {user.avatar}
          </div>
        )}
      </div>
    </header>
  );
}
