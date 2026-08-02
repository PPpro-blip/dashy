"use client";

import { useCallback, useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import type { User } from "@/types";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(storage.getUser());
  }, []);

  const login = useCallback((u: User) => {
    storage.setUser(u);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    storage.setUser(null);
    setUser(null);
  }, []);

  return { user, login, logout };
}