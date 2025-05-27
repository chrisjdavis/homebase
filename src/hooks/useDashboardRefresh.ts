import { useEffect, useCallback, useRef, useMemo } from 'react'
import { useDashboardStore } from '@/store/dashboard-store'
import { useSession } from 'next-auth/react'
import { debounce } from 'lodash'
import { DashboardStats } from '@/types'

const AUTO_REFRESH_INTERVAL = 30000 // 30 seconds
const ERROR_RETRY_COUNT = 3
const ERROR_RETRY_INTERVAL = 5000 // 5 seconds
const DEBOUNCE_WAIT = 1000 // 1 second

async function fetchDashboardStats(_userId: string): Promise<DashboardStats> {
  const response = await fetch(`/api/dashboard/stats`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    }
  })
  
  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.error || 'Failed to fetch dashboard stats')
  }

  // Cache the response in memory
  const data = await response.json()
  return data
}

export function useDashboardRefresh() {
  const { 
    isStale, 
    setLoading, 
    setRefreshing,
    setStats, 
    setError,
    retryCount,
    incrementRetryCount,
    resetRetryCount
  } = useDashboardStore()
  
  const { data: session } = useSession()
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isRefreshingRef = useRef<boolean>(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Create refresh function with proper dependencies
  const refresh = useCallback((isInitialLoad: boolean) => {
    if (isRefreshingRef.current || !session?.user?.id) {
      return;
    }

    const currentAbortController = abortControllerRef.current;
    if (currentAbortController) {
      currentAbortController.abort();
    }

    const newAbortController = new AbortController();
    abortControllerRef.current = newAbortController;

    const doRefresh = async () => {
      try {
        isRefreshingRef.current = true;
        if (isInitialLoad) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }
        
        const data = await fetchDashboardStats(session.user.id);
        setStats(data);
        void resetRetryCount();
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }

        console.error('Dashboard refresh error:', error);
        if (retryCount < ERROR_RETRY_COUNT) {
          void incrementRetryCount();
          setTimeout(() => refresh(isInitialLoad), ERROR_RETRY_INTERVAL);
        } else {
          setError(error as Error);
        }
      } finally {
        isRefreshingRef.current = false;
        if (isInitialLoad) {
          setLoading(false);
        } else {
          setRefreshing(false);
        }
      }
    };

    doRefresh();
  }, [
    session?.user?.id,
    setLoading,
    setRefreshing,
    setStats,
    setError,
    retryCount,
    incrementRetryCount,
    resetRetryCount
  ]);

  const debouncedRefresh = useMemo(
    () => debounce(refresh, DEBOUNCE_WAIT),
    [refresh]
  );

  const scheduleRefresh = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    refreshTimeoutRef.current = setTimeout(() => {
      if (typeof isStale === 'function' && isStale()) {
        debouncedRefresh(false);
      }
      scheduleRefresh();
    }, AUTO_REFRESH_INTERVAL);
  }, [debouncedRefresh, isStale]);

  useEffect(() => {
    // Initial load if data is stale
    if (typeof isStale === 'function' && isStale()) {
      debouncedRefresh(true);
    }

    // Set up auto-refresh
    scheduleRefresh();

    // Set up visibility change handler with request cancellation
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && typeof isStale === 'function' && isStale()) {
        debouncedRefresh(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Set up focus handler with request cancellation
    const handleFocus = () => {
      if (typeof isStale === 'function' && isStale()) {
        debouncedRefresh(false);
      }
    };
    window.addEventListener('focus', handleFocus);

    // Store the current abort controller for cleanup
    const currentAbortController = abortControllerRef.current;

    return () => {
      // Clean up all resources
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      if (currentAbortController) {
        currentAbortController.abort();
      }
      debouncedRefresh.cancel();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [debouncedRefresh, isStale, scheduleRefresh]);

  return {
    refresh: debouncedRefresh,
    scheduleRefresh
  };
} 