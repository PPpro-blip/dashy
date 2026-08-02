"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Mic,
  Square,
  Volume2,
  VolumeX,
  Headphones,
  Play,
  Pause,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useVoice } from "@/hooks/use-voice";
import { useSettings } from "@/hooks/use-settings";
import { cn } from "@/lib/utils";

export default function VoicePage() {
  const { settings, updateSettings } = useSettings();
  const [transcript, setTranscript] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);

  const voice = useVoice({
    enabled: settings.voiceEnabled,
    ttsEnabled: settings.ttsEnabled,
    ttsVoice: settings.ttsVoice,
    speechRate: settings.speechRate,
    onTranscript: setTranscript,
  });

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const load = () => setVoices(window.speechSynthesis.getVoices());
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
  }, []);

  const previewVoice = (text: string) => {
    voice.speak(text);
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Voice</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Voice chat with realtime waveform, TTS, and hands-free mode
          </p>
        </div>

        {/* Main voice control */}
        <Card className="mb-6">
          <CardContent className="flex flex-col items-center p-8">
            {/* Waveform */}
            <div className="mb-6 flex h-24 items-center justify-center gap-1">
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.span
                  key={i}
                  className={cn(
                    "w-1.5 rounded-full",
                    voice.state.listening
                      ? "bg-cyan-400"
                      : voice.state.speaking
                      ? "bg-violet-400"
                      : "bg-white/[0.08]"
                  )}
                  animate={{
                    height: voice.state.listening || voice.state.speaking
                      ? `${20 + Math.random() * 60}px`
                      : 8,
                    opacity: voice.state.listening || voice.state.speaking ? 1 : 0.3,
                  }}
                  transition={{
                    duration: 0.3,
                    repeat: voice.state.listening || voice.state.speaking ? Infinity : 0,
                    repeatType: "reverse",
                    delay: i * 0.03,
                  }}
                />
              ))}
            </div>

            {/* Status */}
            <p className="mb-6 text-sm text-muted-foreground">
              {voice.state.listening
                ? "Listening…"
                : voice.state.speaking
                ? "Speaking…"
                : voice.state.handsFree
                ? "Hands-free mode active"
                : "Ready"}
            </p>

            {/* Transcript */}
            {transcript && (
              <div className="mb-6 w-full max-w-md rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center text-sm">
                {transcript}
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={voice.toggleMute}
                title={voice.state.muted ? "Unmute" : "Mute"}
                aria-label={voice.state.muted ? "Unmute" : "Mute"}
              >
                {voice.state.muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>

              <Button
                variant={voice.state.listening ? "destructive" : "cyan"}
                size="lg"
                className="h-16 w-16 rounded-full"
                onClick={voice.toggleListening}
                aria-label={voice.state.listening ? "Stop listening" : "Start listening"}
              >
                {voice.state.listening ? (
                  <Square className="h-6 w-6" />
                ) : (
                  <Mic className="h-6 w-6" />
                )}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={voice.stopSpeaking}
                title="Stop speaking"
                aria-label="Stop speaking"
              >
                <Pause className="h-4 w-4" />
              </Button>
            </div>

            {/* Hands-free */}
            <div className="mt-6 flex items-center gap-3">
              <Headphones className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Hands-free mode</span>
              <Switch
                checked={voice.state.handsFree}
                onCheckedChange={voice.toggleHandsFree}
              />
            </div>
          </CardContent>
        </Card>

        {/* Voice selector */}
        <Card className="mb-6">
          <CardContent className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Voice</h3>
              <Badge variant="cyan">{voices.length} available</Badge>
            </div>

            <div className="relative">
              <button
                onClick={() => setVoiceMenuOpen((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-sm transition-colors hover:border-white/[0.15]"
              >
                <span>
                  {settings.ttsVoice === "default"
                    ? "System Default"
                    : settings.ttsVoice}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform",
                    voiceMenuOpen && "rotate-180"
                  )}
                />
              </button>

              {voiceMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setVoiceMenuOpen(false)}
                  />
                  <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-64 overflow-y-auto rounded-xl border border-white/[0.08] bg-card p-2 shadow-2xl animate-scale-in">
                    <button
                      onClick={() => {
                        updateSettings({ ttsVoice: "default" });
                        voice.setVoice("default");
                        setVoiceMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-accent"
                    >
                      System Default
                      {settings.ttsVoice === "default" && (
                        <Badge variant="cyan">Active</Badge>
                      )}
                    </button>
                    {voices.map((v) => (
                      <button
                        key={v.name}
                        onClick={() => {
                          updateSettings({ ttsVoice: v.name });
                          voice.setVoice(v.name);
                          setVoiceMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-accent"
                      >
                        <span className="truncate">{v.name}</span>
                        {settings.ttsVoice === v.name && (
                          <Badge variant="cyan">Active</Badge>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardContent className="p-5">
            <h3 className="mb-3 text-sm font-semibold">Voice Preview</h3>
            <div className="space-y-2">
              {[
                "Hello! I'm DashyCore, your AI operating system.",
                "I can help you think, search, and create.",
                "Let's build something amazing together.",
              ].map((text) => (
                <button
                  key={text}
                  onClick={() => previewVoice(text)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-left text-sm transition-colors hover:border-cyan-500/30 hover:bg-white/[0.04]"
                >
                  <Play className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span className="truncate text-muted-foreground group-hover:text-foreground">
                    {text}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}