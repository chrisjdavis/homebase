import { create } from 'zustand'
import type { DashboardStats } from '@/types'

const STALE_TIME = 5 * 60 * 1000 // 5 minutes in milliseconds
const ERROR_RETRY_COUNT = 3
const ERROR_RETRY_INTERVAL = 5000 // 5 seconds

interface DashboardState {
  stats: DashboardStats | null
  isLoading: boolean
  error: Error | null
  lastUpdated: number | null
  isRefreshing: boolean
  retryCount: number
  setStats: (stats: DashboardStats) => void
  setError: (error: Error | null) => void
  setLoading: (isLoading: boolean) => void
  clearStats: () => void
  refresh: () => Promise<void>
  startRefresh: () => void
  endRefresh: () => void
  incrementRetry: () => void
  resetRetry: () => void
  isStale: () => boolean
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  stats: null,
  isLoading: false,
  error: null,
  lastUpdated: null,
  isRefreshing: false,
  retryCount: 0,

  setStats: (stats) => set({ 
    stats, 
    lastUpdated: Date.now(), 
    error: null,
    retryCount: 0 
  }),

  setError: (error) => set({ 
    error, 
    isLoading: false,
    isRefreshing: false
  }),

  setLoading: (isLoading) => set({ isLoading }),

  clearStats: () => set({ 
    stats: null, 
    lastUpdated: null, 
    error: null,
    retryCount: 0
  }),

  startRefresh: () => set({ isRefreshing: true }),

  endRefresh: () => set({ isRefreshing: false }),

  incrementRetry: () => set((state) => ({ 
    retryCount: state.retryCount + 1 
  })),

  resetRetry: () => set({ retryCount: 0 }),

  isStale: () => {
    const { lastUpdated } = get()
    if (!lastUpdated) return true
    return Date.now() - lastUpdated > STALE_TIME
  },

  refresh: async () => {
    const state = get()
    if (state.isRefreshing) return

    try {
      state.startRefresh()
      const response = await fetch('/api/dashboard/stats', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        console.error('Dashboard refresh error response:', data)
        throw new Error(data.error || 'Failed to fetch dashboard stats')
      }
      
      state.setStats(data)
      state.resetRetry()
    } catch (error) {
      console.error('Dashboard refresh error:', error)
      if (state.retryCount < ERROR_RETRY_COUNT) {
        state.incrementRetry()
        setTimeout(() => {
          state.refresh()
        }, ERROR_RETRY_INTERVAL)
      } else {
        state.setError(error as Error)
      }
    } finally {
      state.endRefresh()
    }
  }
})) 