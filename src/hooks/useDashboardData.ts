import { useQuery } from "@tanstack/react-query"
import type { DashboardStats } from "@/types"

async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const response = await fetch("/api/dashboard/stats")
    if (!response.ok) {
      throw new Error(`Failed to fetch dashboard stats: ${response.statusText}`)
    }
    return response.json()
  } catch (error) {
    throw error instanceof Error ? error : new Error('Failed to fetch dashboard stats')
  }
}

interface UseDashboardDataOptions {
  initialData?: DashboardStats
  enabled?: boolean
  refetchInterval?: number | false
}

export function useDashboardData({ 
  initialData, 
  enabled = true,
  refetchInterval = 30000 // Default to 30 seconds
}: UseDashboardDataOptions = {}) {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
    initialData,
    enabled,
    refetchInterval,
    retry: false, // Don't retry on error for testing purposes
    staleTime: 10000, // Consider data fresh for 10 seconds
    gcTime: 300000, // Keep unused data in cache for 5 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  })
} 