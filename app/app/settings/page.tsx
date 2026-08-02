"use client";

import { useState } from "react";
import {
  SlidersHorizontal,
  Palette,
  Mic,
  Cpu,
  Database,
  Keyboard,
  Info,
  Download,
  Trash2,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useSettings } from "@/hooks/use-settings";
import { useUser } from "@/hooks/use-user";
import { useModel } from "@/hooks/use-model";
import { DASH_MODELS, MODEL_KEYS } from "@/lib/models";
import { THEMES, FONT_SIZES } from "@/lib/settings";
import { storage } from "@/lib/storage";
import { cn } from "@/lib/utils";
import type { ModelKey } from "@/types";

type Tab = "general" | "appearance" | "voice" | "models" | "data" | "shortcuts" | "about";

const TABS: { key: Tab; label: string; icon: typeof SlidersHorizontal }[] = [
  { key: "general", label: "General", icon: SlidersHorizontal },
  { key: "appearance", label: "Appearance", icon: Palette },
  { key: "voice", label: "Voice", icon: Mic },
  { key: "models", label: "Models", icon: Cpu },
  { key: "data", label: "Data", icon: Database },
  { key: "shortcuts", label: "Shortcuts", icon: Keyboard },
  { key: "about", label: "About", icon: Info },
];

const SHORTCUTS = [
  { label: "New chat", keys: ["⌘", "⇧", "O"] },
  { label: "Search chats", keys: ["⌘", "K"] },
  { label: "Toggle sidebar", keys: ["⌘", "B"] },
  { label: "Focus input", keys: ["/"] },
  { label: "Send message", keys: ["Enter"] },
  { label: "New line", keys: ["⇧", "Enter"] },
  { label: "Settings", keys: ["⌘", ","] },
  { label: "Voice input", keys: ["⌘", "⇧", "V"] },
  { label: "Close modal", keys: ["Esc"] },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("general");
  const { settings, updateSettings } = useSettings();
  const { user } = useUser();
  const { model, changeModel } = useModel();
  const [name, setName] = useState(user?.name ?? "");

  const exportData = () => {
    const data = {
      user: storage.getUser(),
      chats: storage.getChats(),
      memories: storage.getMemories(),
      projects: storage.getProjects(),
      settings: storage.getSettings(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dashycore-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteAll = () => {
    if (!confirm("Delete all data? This cannot be undone.")) return;
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl p-6">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure your DashyCore workspace
        </p>

        <div className="mt-6 flex gap-6">
          {/* Tabs */}
          <nav className="w-48 shrink-0 space-y-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  tab === t.key
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </nav>

          {/* Panel */}
          <div className="min-w-0 flex-1">
            {tab === "general" && (
              <div className="space-y-4">
                <Card>
                  <CardContent className="space-y-4 p-5">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                        Display Name
                      </label>
                      <div className="flex gap-2">
                        <Input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                        />
                        <Button
                          variant="cyan"
                          onClick={() => {
                            if (user) {
                              const updated = { ...user, name: name || user.name };
                              storage.setUser(updated);
                            }
                          }}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                    <Separator />
                    <SettingToggle
                      label="Send on Enter"
                      desc="Press Enter to send (Shift+Enter for new line)"
                      checked={settings.enterToSend}
                      onChange={(v) => updateSettings({ enterToSend: v })}
                    />
                    <SettingToggle
                      label="Stream responses"
                      desc="Show AI responses word-by-word"
                      checked={settings.streaming}
                      onChange={(v) => updateSettings({ streaming: v })}
                    />
                  </CardContent>
                </Card>
              </div>
            )}

            {tab === "appearance" && (
              <div className="space-y-4">
                <Card>
                  <CardContent className="space-y-4 p-5">
                    <div>
                      <label className="mb-2 block text-xs font-medium text-muted-foreground">
                        Theme
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {THEMES.map((t) => (
                          <button
                            key={t.key}
                            onClick={() => updateSettings({ theme: t.key })}
                            className={cn(
                              "flex flex-col items-center gap-2 rounded-xl border p-3 transition-all",
                              settings.theme === t.key
                                ? "border-cyan-500/50 bg-cyan-500/5"
                                : "border-white/[0.06] hover:border-white/[0.12]"
                            )}
                          >
                            <span
                              className="h-10 w-full rounded-lg"
                              style={{ background: t.preview }}
                            />
                            <span className="text-xs">{t.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <label className="mb-2 block text-xs font-medium text-muted-foreground">
                        Font Size
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {FONT_SIZES.map((f) => (
                          <button
                            key={f.key}
                            onClick={() => updateSettings({ fontSize: f.key })}
                            className={cn(
                              "rounded-lg border px-3 py-2 text-sm transition-all",
                              settings.fontSize === f.key
                                ? "border-cyan-500/50 bg-cyan-500/5"
                                : "border-white/[0.06] hover:border-white/[0.12]"
                            )}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {tab === "voice" && (
              <div className="space-y-4">
                <Card>
                  <CardContent className="space-y-4 p-5">
                    <SettingToggle
                      label="Voice Input"
                      desc="Enable microphone for voice messages"
                      checked={settings.voiceEnabled}
                      onChange={(v) => updateSettings({ voiceEnabled: v })}
                    />
                    <SettingToggle
                      label="Text-to-Speech"
                      desc="Read AI responses aloud"
                      checked={settings.ttsEnabled}
                      onChange={(v) => updateSettings({ ttsEnabled: v })}
                    />
                    <Separator />
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                        Speech Rate
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0.5"
                          max="2"
                          step="0.1"
                          value={settings.speechRate}
                          onChange={(e) =>
                            updateSettings({ speechRate: parseFloat(e.target.value) })
                          }
                          className="flex-1 accent-cyan-500"
                        />
                        <span className="w-10 text-right text-sm">
                          {settings.speechRate.toFixed(1)}x
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {tab === "models" && (
              <div className="space-y-4">
                {MODEL_KEYS.map((key) => {
                  const m = DASH_MODELS[key];
                  const active = model === key;
                  return (
                    <Card
                      key={key}
                      className={cn(
                        "transition-all",
                        active && "border-cyan-500/40"
                      )}
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-sm font-semibold">{m.displayName}</h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {m.description}
                            </p>
                            <div className="mt-2 flex gap-1.5">
                              <span className="rounded-full bg-white/[0.04] px-2 py-0.5 text-[10px] text-muted-foreground">
                                {m.openRouterModel}
                              </span>
                              <span className="rounded-full bg-white/[0.04] px-2 py-0.5 text-[10px] text-muted-foreground">
                                {m.maxTokens.toLocaleString()} tokens
                              </span>
                            </div>
                          </div>
                          <Button
                            variant={active ? "cyan" : "outline"}
                            size="sm"
                            onClick={() => changeModel(key as ModelKey)}
                          >
                            {active ? "Active" : "Select"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            {tab === "data" && (
              <div className="space-y-4">
                <Card>
                  <CardContent className="space-y-4 p-5">
                    <div>
                      <h3 className="text-sm font-semibold">Export Data</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Download all your chats, memories, projects, and settings as JSON.
                      </p>
                      <Button variant="outline" className="mt-3" onClick={exportData}>
                        <Download className="h-4 w-4" />
                        Export All Data
                      </Button>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-semibold text-destructive">
                        Delete All Data
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Permanently delete all chats, memories, projects, and settings.
                      </p>
                      <Button
                        variant="destructive"
                        className="mt-3"
                        onClick={deleteAll}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Everything
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {tab === "shortcuts" && (
              <Card>
                <CardContent className="p-5">
                  <div className="space-y-2">
                    {SHORTCUTS.map((s) => (
                      <div
                        key={s.label}
                        className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-white/[0.02]"
                      >
                        <span className="text-sm">{s.label}</span>
                        <div className="flex gap-1">
                          {s.keys.map((k) => (
                            <kbd
                              key={k}
                              className="rounded border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-xs"
                            >
                              {k}
                            </kbd>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {tab === "about" && (
              <Card>
                <CardContent className="flex flex-col items-center p-8 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-500">
                    <Cpu className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="text-lg font-bold">DashyCore AI</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Version 6.0 · Production
                  </p>
                  <p className="mt-4 max-w-sm text-sm text-muted-foreground">
                    Your AI Operating System — one workspace for chat, thinking,
                    knowledge, memory, agents, voice, and projects.
                  </p>
                  <p className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
                    Built with{" "}
                    <Heart className="h-3 w-3 text-rose-500" /> by{" "}
                    <strong>Pratham Pandey</strong>
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground/40">
                    © 2025 DashyCore. All rights reserved.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingToggle({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}