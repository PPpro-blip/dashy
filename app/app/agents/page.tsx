"use client";

import { Bot, CalendarRange, Code2, PenLine, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const AGENTS = [
  ["Planner", "Turn ambitious goals into a clear, sequenced plan.", CalendarRange],
  ["Research", "Collect and organize source-backed findings.", Search],
  ["Coding", "Ship, review, and improve production-ready software.", Code2],
  ["Writing", "Draft, edit, and refine work in your voice.", PenLine],
] as const;

export default function AgentsPage() {
  return <div className="h-full overflow-y-auto"><div className="mx-auto max-w-6xl p-6 lg:p-10">
    <p className="page-eyebrow">Capabilities</p><h1 className="page-heading">Specialists when you need them.</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Choose a focused assistant for structured work. Each agent keeps the workspace simple while helping you move faster.</p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{AGENTS.map(([name, description, Icon]) => <Card key={name} className="group transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30"><CardContent className="p-5"><div className="flex items-start justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500"><Icon className="h-5 w-5 text-slate-950" /></div><Badge variant="success">Ready</Badge></div><h2 className="mt-6 text-base font-semibold">{name}</h2><p className="mt-2 min-h-10 text-sm leading-5 text-muted-foreground">{description}</p><Button variant="outline" className="mt-6 w-full">Open workspace</Button></CardContent></Card>)}</div>
    <div className="app-surface mt-8 flex items-center gap-4 p-6"><Bot className="h-5 w-5 text-cyan-300" /><p className="text-sm text-muted-foreground">Agents are designed to be focused, transparent, and complementary to your chats.</p></div>
  </div></div>;
}
