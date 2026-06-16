"use client";

import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";
import { PlayerProvider } from "@/lib/player";

export default function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <PlayerProvider>{children}</PlayerProvider>
    </SessionProvider>
  );
}
