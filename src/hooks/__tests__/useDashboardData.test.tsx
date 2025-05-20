import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useDashboardData } from '../useDashboardData'
import * as React from 'react'

const mockStats = {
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
global.fetch = jest.fn()

describe('useDashboardData', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    })
    jest.clearAllMocks()
  })

  const createWrapper = () => {
    return function Wrapper({ children }: { children: React.ReactNode }) {
      return (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      )
    }
  }

  it('fetches dashboard data successfully', async () => {
    // Mock successful fetch
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats,
    })

    const { result } = renderHook(() => useDashboardData(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockStats)
  })

  it('handles fetch error', async () => {
    // Mock failed fetch with a network error
    ;(global.fetch as jest.Mock).mockImplementationOnce(() => {
      throw new Error('Network error')
    })

    const { result } = renderHook(() => useDashboardData(), {
      wrapper: createWrapper(),
    })

    // Wait for the error state
    await waitFor(
      () => {
        expect(result.current.isError).toBe(true)
      },
      { timeout: 3000 }
    )

    expect(result.current.error).toBeDefined()
    expect((result.current.error as Error).message).toBe('Network error')
  })

  it('uses initial data when provided', () => {
    const { result } = renderHook(
      () => useDashboardData({ initialData: mockStats }),
      { wrapper: createWrapper() }
    )

    expect(result.current.data).toEqual(mockStats)
  })

  it('respects enabled option', () => {
    const { result } = renderHook(
      () => useDashboardData({ enabled: false }),
      { wrapper: createWrapper() }
    )

    expect(result.current.isLoading).toBe(false)
    expect(global.fetch).not.toHaveBeenCalled()
  })
}) 