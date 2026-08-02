"use client";

import { useCallback, useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import type { ModelKey } from "@/types";

export function useModel() {
  const [model, setModel] = useState<ModelKey>("dash-allround");

  useEffect(() => {
    setModel(storage.getSettings().defaultModel);
  }, []);

  const changeModel = useCallback((key: ModelKey) => {
    setModel(key);
    const settings = storage.getSettings();
    storage.setSettings({ ...settings, defaultModel: key });
  }, []);

  return { model, changeModel };
}