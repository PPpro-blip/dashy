"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Terminal,
  Cpu,
  Database,
  Globe,
  Activity,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WORKER_ENDPOINT, SPEEDGEN_ENDPOINT } from "@/lib/models";

interface ServiceStatus {
  name: string;
  endpoint: string;
  status: "online" | "offline" | "checking";
  latency: number | null;
}

const INITIAL_SERVICES: ServiceStatus[] = [
  {
    name: "dashy-flow-state",
    endpoint: WORKER_ENDPOINT,
    status: "checking",
    latency: null,
  },
  {
    name: "dashy-digest",
    endpoint: "https://dashy-digest.kamleshprathampandey.workers.dev",
    status: "checking",
    latency: null,
  },
  {
    name: "SpeedGen (Images)",
    endpoint: SPEEDGEN_ENDPOINT,
    status: "checking",
    latency: null,
  },
  {
    name: "Qdrant (Vector DB)",
    endpoint: "https://qdrant.dashycore.ai",
    status: "checking",
    latency: null,
  },
];

export default function DevPage() {
  const [services, setServices] = useState<ServiceStatus[]>(INITIAL_SERVICES);
  const [logs, setLogs] = useState<string[]>([
    "[DashyCore] Dev console initialized",
    "[DashyCore] Checking service health…",
  ]);

  const checkServices = () => {
    setServices((prev) =>
      prev.map((s) => ({ ...s, status: "checking" as const, latency: null }))
    );
    setLogs((prev) => [...prev, "[DashyCore] Running health checks…"]);

    services.forEach((service, i) => {
      const start = Date.now();
      fetch(service.endpoint, { method: "HEAD", mode: "no-cors" })
        .then(() => {
          const latency = Date.now() - start;
          setServices((prev) =>
            prev.map((s, j) =>
              j === i
                ? { ...s, status: "online" as const, latency }
                : s
            )
          );
          setLogs((prev) => [
            ...prev,
            `[${service.name}] ✓ Online (${latency}ms)`,
          ]);
        })
        .catch(() => {
          setServices((prev) =>
            prev.map((s, j) =>
              j === i ? { ...s, status: "offline" as const, latency: null } : s
            )
          );
          setLogs((prev) => [
            ...prev,
            `[${service.name}] ✗ Unreachable`,
          ]);
        });
    });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Developer</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Service health, diagnostics, and system status
            </p>
          </div>
          <Button variant="cyan" onClick={checkServices}>
            <RefreshCw className="h-4 w-4" />
            Run Checks
          </Button>
        </div>

        {/* Services */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      s.status === "online"
                        ? "bg-emerald-500/10"
                        : s.status === "offline"
                        ? "bg-destructive/10"
                        : "bg-white/[0.04]"
                    }`}
                  >
                    {s.status === "online" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : s.status === "offline" ? (
                      <XCircle className="h-5 w-5 text-destructive" />
                    ) : (
                      <Activity className="h-5 w-5 animate-pulse text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="truncate text-[10px] text-muted-foreground">
                      {s.endpoint}
                    </p>
                  </div>
                  <Badge
                    variant={
                      s.status === "online"
                        ? "success"
                        : s.status === "offline"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {s.status === "online"
                      ? `${s.latency}ms`
                      : s.status === "offline"
                      ? "Offline"
                      : "Checking…"}
                  </Badge>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Console */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Terminal className="h-4 w-4 text-cyan-400" />
              Console
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-white/[0.06] bg-black/40 p-4 font-mono text-xs">
              {logs.map((log, i) => (
                <p
                  key={i}
                  className={
                    log.includes("✓")
                      ? "text-emerald-400"
                      : log.includes("✗")
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }
                >
                  {log}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Architecture */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ArchCard icon={Cpu} title="LLM Providers" desc="Groq · OpenRouter · Gemini" />
          <ArchCard icon={Database} title="Vector DB" desc="Qdrant · Jina v4 embeddings" />
          <ArchCard icon={Globe} title="Edge Runtime" desc="Cloudflare Workers" />
        </div>
      </div>
    </div>
  );
}

function ArchCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: typeof Cpu;
  title: string;
  desc: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <Icon className="mb-2 h-5 w-5 text-cyan-400" />
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
      </CardContent>
    </Card>
  );
}