"use client";

import type { PropsWithChildren } from "react";
import { PlatformProvider } from "@/contexts/PlatformContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ToastProvider } from "@/contexts/ToastContext";

export default function Providers({ children }: PropsWithChildren) {
  return (
    <PlatformProvider>
      <AuthProvider>
        <ToastProvider>{children}</ToastProvider>
      </AuthProvider>
    </PlatformProvider>
  );
}
