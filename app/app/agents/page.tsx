"use client";

import { motion } from "framer-motion";
import {
  Bot,
  CalendarRange,
  Search,
  Code2,
  PenLine,
  Image,
  Mic,
  Wrench,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/types";

const AGENTS: Agent[] = [
  {
    id: "planner",
    name: "Planner",
    description: "Break down complex goals into actionable steps and timelines.",
    icon: "calendar",
    status: "available",
    capabilities: ["Task breakdown", "Timelines", "Milestones"],
  },
  {
    id: "research",
    name: "Research Agent",
    description: "Search the web and synthesize findings into structured reports.",
    icon: "search",
    status: "available",
    capabilities: ["Web search", "Summaries", "Citations"],
  },
  {
    id: "coding",
    name: "Coding Agent",
    description: "Write, review, and debug production-ready code across languages.",
    icon: "code",
    status: "available",
    capabilities: ["Code gen", "Debugging", "Refactoring"],
  },
  {
    id: "writing",
    name: "Writing Agent",
    description: "Craft compelling content, essays, and creative pieces.",
    icon: "pen",
    status: "available",
    capabilities: ["Content", "Editing", "Tone control"],
  },
  {
    id: "image",
    name: "Image Agent",
    description: "Generate and refine images with advanced prompt control.",
    icon: "image",
    status: "coming-soon",
    capabilities: ["Image gen", "Style control", "Variations"],
  },
  {
    id: "voice",
    name: "Voice Agent",
    description: "Voice conversations with realtime transcription and TTS.",
    icon: "mic",
    status: "coming-soon",
    capabilities: ["Voice chat", "Transcription", "TTS"],
  },
  {
    id: "tools",
    name: "Tool Runner",
    description: "Execute tools like calculators, file readers, and task managers.",
    icon: "wrench",
    status: "coming-soon",
    capabilities: ["Calculator", "File I/O", "Task manager"],
  },
];

const ICONS: Record<string, typeof Bot> = {
  calendar: CalendarRange,
  search: Search,
  code: Code2,
  pen: PenLine,
  image: Image,
  mic: Mic,
  wrench: Wrench,
};

export default function AgentsPage() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Agents</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Specialized AI agents for planning, research, coding, and more
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map((agent, i) => {
            const Icon = ICONS[agent.icon] ?? Bot;
            const available = agent.status === "available";
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className={`group relative h-full transition-all ${
                    available
                      ? "hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/5"
                      : "opacity-60"
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-500">
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      {available ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Available
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <Lock className="h-3 w-3" />
                          Coming Soon
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="mt-3 text-base">{agent.name}</CardTitle>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {agent.description}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {agent.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="rounded-full bg-white/[0.04] px-2 py-0.5 text-[10px] text-muted-foreground"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                    <Button
                      variant={available ? "cyan" : "outline"}
                      className="w-full"
                      disabled={!available}
                    >
                      {available ? "Launch Agent" : "Unlock Soon"}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}