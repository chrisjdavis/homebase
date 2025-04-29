"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactNode, useState } from "react"

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 0, // Consider all data stale immediately
            gcTime: 0, // Disable garbage collection (caching)
            refetchOnWindowFocus: true, // Refetch when window gains focus
            refetchOnMount: true, // Refetch when component mounts
            retry: 0, // Don't retry failed requests
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
} 