import { useEffect, useCallback, useRef } from 'react'
import { useDashboardStore } from '@/store/dashboard-store'

const AUTO_REFRESH_INTERVAL = 30000 // 30 seconds

export function useDashboardRefresh() {
  const { refresh, isStale } = useDashboardStore()
  const refreshTimeoutRef = useRef<NodeJS.Timeout>()

  const scheduleRefresh = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current)
    }

    refreshTimeoutRef.current = setTimeout(() => {
      if (isStale()) {
        refresh()
      }
      scheduleRefresh()
    }, AUTO_REFRESH_INTERVAL)
  }, [refresh, isStale])

  useEffect(() => {
    // Initial load if data is stale
    if (isStale()) {
      refresh()
    }

    // Set up auto-refresh
    scheduleRefresh()

    // Set up visibility change handler
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isStale()) {
        refresh()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Set up focus handler
    const handleFocus = () => {
      if (isStale()) {
        refresh()
      }
    }
    window.addEventListener('focus', handleFocus)

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current)
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
    }
  }, [refresh, isStale, scheduleRefresh])

  return {
    refresh,
    scheduleRefresh
  }
} 