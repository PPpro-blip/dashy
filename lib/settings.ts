import type { Settings } from "@/types";

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  fontSize: "medium",
  defaultModel: "dash-allround",
  enterToSend: true,
  streaming: true,
  voiceEnabled: true,
  ttsEnabled: false,
  ttsVoice: "default",
  speechRate: 1,
};

export const THEMES = [
  { key: "dark", label: "Dark", preview: "#0a0a0f" },
  { key: "light", label: "Light", preview: "#f8f9fa" },
  { key: "midnight", label: "Midnight", preview: "#0d1117" },
  { key: "cyber", label: "Cyber", preview: "#080818" },
  { key: "nord", label: "Nord", preview: "#2e3440" },
  { key: "glass", label: "Glass", preview: "#0b0b12" },
] as const;

export const FONT_SIZES = [
  { key: "small", label: "Small (14px)", value: "14px" },
  { key: "medium", label: "Medium (16px)", value: "16px" },
  { key: "large", label: "Large (18px)", value: "18px" },
] as const;