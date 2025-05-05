"use client";

import { SessionProvider } from "next-auth/react";
 
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider 
      refetchInterval={2 * 60} // Refetch session every 2 minutes
      refetchOnWindowFocus={true}
      refetchWhenOffline={false} // Don't waste resources when offline
    >
      {children}
    </SessionProvider>
  );
} 