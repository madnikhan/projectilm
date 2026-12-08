"use client";

import { SerwistProvider } from "@serwist/next/react";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SerwistProvider
      swUrl="/sw.js"
      disable={process.env.NODE_ENV === "development"}
    >
      <ThemeProvider defaultTheme="dark" enableSystem>
        {children}
        <Toaster richColors closeButton position="top-center" />
      </ThemeProvider>
    </SerwistProvider>
  );
}
