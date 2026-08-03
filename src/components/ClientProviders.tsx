"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { AppProvider } from "@/context/AppContext";
import { ConfirmProvider } from "@/components/ui/ConfirmDialog";
import { Toaster } from "@/components/ui/Toaster";

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AppProvider>
        <ConfirmProvider>
          {children}
          <Toaster />
        </ConfirmProvider>
      </AppProvider>
    </SessionProvider>
  );
}
