"use client";

import { useEffect } from "react";
import { syncAuthFromSession } from "@/lib/auth-client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void syncAuthFromSession();
  }, []);

  return <>{children}</>;
}
