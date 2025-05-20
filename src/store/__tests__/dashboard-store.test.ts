import { useDashboardStore } from '../dashboard-store'
import type { DashboardStats } from '@/types'

const mockStats: DashboardStats = {
  completedTasks: 5,
  openTasks: 10,
  totalCommitsThisWeek: 15,
  activeTeamMembers: 3,
  activeProjects: 2,
  connectedGitHubRepos: 1,
  pendingInvitations: 0,
  projectPulses: [],
  recentActivity: []
}

// Mock fetch globally
const mockFetch = jest.fn()
global.fetch = mockFetch

describe('Dashboard Store', () => {
  beforeEach(() => {
    useDashboardStore.setState({
      stats: null,
      isLoading: false,
      error: null,
      lastUpdated: null,
      isRefreshing: false,
      retryCount: 0
    })
    jest.clearAllMocks()
    jest.useRealTimers()
  })

  it('should initialize with default values', () => {
    const state = useDashboardStore.getState()
    expect(state.stats).toBeNull()
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
    expect(state.lastUpdated).toBeNull()
    expect(state.isRefreshing).toBe(false)
    expect(state.retryCount).toBe(0)
  })

  it('should set stats and update lastUpdated', () => {
    const before = Date.now()
    useDashboardStore.getState().setStats(mockStats)
    const after = Date.now()
    
    const state = useDashboardStore.getState()
    expect(state.stats).toEqual(mockStats)
    expect(state.error).toBeNull()
    expect(state.lastUpdated).toBeGreaterThanOrEqual(before)
    expect(state.lastUpdated).toBeLessThanOrEqual(after)
    expect(state.retryCount).toBe(0)
  })

  it('should set error and disable loading/refreshing', () => {
    const error = new Error('Test error')
    useDashboardStore.getState().setLoading(true)
    useDashboardStore.getState().startRefresh()
    useDashboardStore.getState().setError(error)
    
    const state = useDashboardStore.getState()
    expect(state.error).toBe(error)
    expect(state.isLoading).toBe(false)
    expect(state.isRefreshing).toBe(false)
  })

  it('should handle refresh states correctly', () => {
    const state = useDashboardStore.getState()
    state.startRefresh()
    expect(useDashboardStore.getState().isRefreshing).toBe(true)
    
    state.endRefresh()
    expect(useDashboardStore.getState().isRefreshing).toBe(false)
  })

  it('should handle retry count correctly', () => {
    const state = useDashboardStore.getState()
    state.incrementRetry()
    expect(useDashboardStore.getState().retryCount).toBe(1)
    
    state.incrementRetry()
    expect(useDashboardStore.getState().retryCount).toBe(2)
    
    state.resetRetry()
    expect(useDashboardStore.getState().retryCount).toBe(0)
  })

  it('should detect stale data correctly', () => {
    const state = useDashboardStore.getState()
    expect(state.isStale()).toBe(true)

    state.setStats(mockStats)
    expect(state.isStale()).toBe(false)

    // Mock date to be 6 minutes in the future
    const realDate = Date.now
    global.Date.now = jest.fn(() => realDate() + 6 * 60 * 1000)
    expect(state.isStale()).toBe(true)
    global.Date.now = realDate
  })

  describe('refresh functionality', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    it('should successfully refresh data', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockStats)
      })

      const state = useDashboardStore.getState()
      const refreshPromise = state.refresh()
      
      expect(state.isRefreshing).toBe(true)
      await refreshPromise
      
      expect(mockFetch).toHaveBeenCalledWith('/api/dashboard/stats')
      expect(state.stats).toEqual(mockStats)
      expect(state.error).toBeNull()
      expect(state.isRefreshing).toBe(false)
      expect(state.retryCount).toBe(0)
    })

    it('should handle refresh errors with retry', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'))

      const state = useDashboardStore.getState()
      const refreshPromise = state.refresh()
      
      await refreshPromise
      expect(state.retryCount).toBe(1)
      
      jest.advanceTimersByTime(5000)
      expect(mockFetch).toHaveBeenCalledTimes(2)
      
      jest.advanceTimersByTime(5000)
      expect(mockFetch).toHaveBeenCalledTimes(3)
      
      jest.advanceTimersByTime(5000)
      expect(mockFetch).toHaveBeenCalledTimes(4)
      expect(state.error).toBeTruthy()
    })

    it('should not start multiple concurrent refreshes', async () => {
      mockFetch.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)))

      const state = useDashboardStore.getState()
      const refresh1 = state.refresh()
      const refresh2 = state.refresh()
      
      expect(refresh1).toBe(refresh2)
      expect(mockFetch).toHaveBeenCalledTimes(1)
    })
  })
}) 