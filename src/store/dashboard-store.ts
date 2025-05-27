import { create } from 'zustand'
import type { DashboardStats } from '@/types'

const STALE_TIME = 5 * 60 * 1000 // 5 minutes in milliseconds

interface DashboardState {
  stats: DashboardStats | null
  isLoading: boolean
  isRefreshing: boolean
  error: Error | null
  lastUpdated: number | null
  retryCount: number
  setStats: (stats: DashboardStats) => void
  setError: (error: Error | null) => void
  setLoading: (isLoading: boolean) => void
  setRefreshing: (isRefreshing: boolean) => void
  incrementRetryCount: () => void
  resetRetryCount: () => void
  clearStats: () => void
  isStale: () => boolean
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  stats: null,
  isLoading: false,
  isRefreshing: false,
  error: null,
  lastUpdated: null,
  retryCount: 0,

  setStats: (stats) => set({ 
    stats, 
    lastUpdated: Date.now(), 
    error: null,
    isLoading: false,
    isRefreshing: false,
    retryCount: 0
  }),

  setError: (error) => set({ 
    error, 
    isLoading: false,
    isRefreshing: false
  }),

  setLoading: (isLoading) => set({ isLoading }),

  setRefreshing: (isRefreshing) => set({ isRefreshing }),

  incrementRetryCount: () => set((state) => ({ 
    retryCount: state.retryCount + 1 
  })),

  resetRetryCount: () => set({ retryCount: 0 }),

  clearStats: () => set({ 
    stats: null, 
    lastUpdated: null, 
    error: null,
    isLoading: false,
    isRefreshing: false,
    retryCount: 0
  }),

  isStale: () => {
    const { lastUpdated } = get()
    if (!lastUpdated) return true
    return Date.now() - lastUpdated > STALE_TIME
  }
})) 