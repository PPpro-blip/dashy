"use client";

import { useCallback, useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { Settings } from "@/types";

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    setSettings(storage.getSettings());
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storage.setSettings(next);
      return next;
    });
  }, []);

  return { settings, updateSettings };
}