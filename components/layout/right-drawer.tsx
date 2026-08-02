"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Database,
  FileText,
  Globe,
  ListChecks,
  X,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { RetrievedMemory, Source, ThinkingPhase } from "@/types";

interface RightDrawerProps {
  open: boolean;
  onClose: () => void;
  memories: RetrievedMemory[];
  sources: Source[];
  thinking: ThinkingPhase | null;
  agentSteps: string[];
  context: string;
}

const THINKING_LABELS: Record<ThinkingPhase, { label: string; icon: typeof Brain }> = {
  planning: { label: "Planning…", icon: Brain },
  retrieving: { label: "Searching Memory…", icon: Database },
  tools: { label: "Determining Tool Usage…", icon: ListChecks },
  preparing: { label: "Preparing Answer…", icon: Sparkles },
};

export function RightDrawer({
  open,
  onClose,
  memories,
  sources,
  thinking,
  agentSteps,
  context,
}: RightDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-[340px] flex-col border-l border-white/[0.06] bg-card/80 backdrop-blur-2xl"
            initial={{ x: 340 }}
            animate={{ x: 0 }}
            exit={{ x: 340 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-4">
              <h3 className="text-sm font-semibold">Context</h3>
              <button
                onClick={onClose}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ScrollArea className="flex-1">
              <div className="space-y-6 p-4">
                {/* Thinking Progress */}
                {thinking && (
                  <Section title="Thinking Progress" icon={Brain}>
                    <div className="space-y-2">
                      {Object.entries(THINKING_LABELS).map(([phase, info]) => {
                        const Icon = info.icon;
                        const active = phase === thinking;
                        const done =
                          ["planning", "retrieving", "tools", "preparing"].indexOf(
                            phase
                          ) <
                          ["planning", "retrieving", "tools", "preparing"].indexOf(
                            thinking
                          );
                        return (
                          <div
                            key={phase}
                            className={cn(
                              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                              active
                                ? "bg-primary/10 text-primary"
                                : done
                                ? "text-muted-foreground"
                                : "text-muted-foreground/40"
                            )}
                          >
                            <Icon
                              className={cn(
                                "h-4 w-4",
                                active && "animate-pulse"
                              )}
                            />
                            <span>{info.label}</span>
                            {done && <Badge variant="success">Done</Badge>}
                          </div>
                        );
                      })}
                    </div>
                  </Section>
                )}

                {/* Memory Hits */}
                {memories.length > 0 && (
                  <Section title="Memory Hits" icon={Database}>
                    <div className="space-y-2">
                      {memories.slice(0, 5).map((m) => (
                        <div
                          key={m.id}
                          className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"
                        >
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {m.payload?.text || m.payload?.sourceText || ""}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <Badge variant="cyan">
                              {Math.round((m.score || 0) * 100)}% match
                            </Badge>
                            {m.payload?.tags?.slice(0, 2).map((t) => (
                              <span
                                key={t}
                                className="text-[10px] text-muted-foreground/60"
                              >
                                #{t}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Section>
                )}

                {/* Sources */}
                {sources.length > 0 && (
                  <Section title="Sources" icon={FileText}>
                    <div className="space-y-2">
                      {sources.map((s) => (
                        <div
                          key={s.id}
                          className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"
                        >
                          <div className="flex items-center gap-2">
                            {s.type === "web" ? (
                              <Globe className="h-3.5 w-3.5 text-cyan-400" />
                            ) : (
                              <FileText className="h-3.5 w-3.5 text-violet-400" />
                            )}
                            <span className="text-xs font-medium">{s.title}</span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                            {s.snippet}
                          </p>
                          <div className="mt-1.5">
                            <Badge variant="secondary">
                              {Math.round(s.score * 100)}% match
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Section>
                )}

                {/* Agent Steps */}
                {agentSteps.length > 0 && (
                  <Section title="Agent Steps" icon={ListChecks}>
                    <ol className="space-y-2">
                      {agentSteps.map((step, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] text-primary">
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </Section>
                )}

                {/* Context */}
                {context && (
                  <Section title="Context" icon={FileText}>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {context}
                    </p>
                  </Section>
                )}

                {!thinking &&
                  memories.length === 0 &&
                  sources.length === 0 &&
                  agentSteps.length === 0 &&
                  !context && (
                    <div className="py-12 text-center">
                      <Brain className="mx-auto mb-3 h-10 w-10 text-muted-foreground/20" />
                      <p className="text-sm text-muted-foreground">
                        No context yet
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground/60">
                        Memory hits, sources, and agent steps will appear here
                      </p>
                    </div>
                  )}
              </div>
            </ScrollArea>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Brain;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h4>
      </div>
      {children}
      <Separator className="mt-4" />
    </div>
  );
}