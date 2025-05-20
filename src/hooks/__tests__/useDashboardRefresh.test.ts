import { renderHook, act } from '@testing-library/react'
import { useDashboardRefresh } from '../useDashboardRefresh'
import { useDashboardStore } from '@/store/dashboard-store'

jest.mock('@/store/dashboard-store')
const mockUseDashboardStore = useDashboardStore as jest.MockedFunction<typeof useDashboardStore>

describe('useDashboardRefresh', () => {
  const mockRefresh = jest.fn()
  const mockIsStale = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()

    mockUseDashboardStore.mockReturnValue({
      refresh: mockRefresh,
      isStale: mockIsStale,
      stats: null,
      isLoading: false,
      error: null,
      lastUpdated: null,
      isRefreshing: false,
      retryCount: 0,
      setStats: jest.fn(),
      setError: jest.fn(),
      setLoading: jest.fn(),
      clearStats: jest.fn(),
      startRefresh: jest.fn(),
      endRefresh: jest.fn(),
      incrementRetry: jest.fn(),
      resetRetry: jest.fn()
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('should refresh initially if data is stale', () => {
    mockIsStale.mockReturnValue(true)
    renderHook(() => useDashboardRefresh())
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })

  it('should not refresh initially if data is not stale', () => {
    mockIsStale.mockReturnValue(false)
    renderHook(() => useDashboardRefresh())
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('should set up auto-refresh', () => {
    mockIsStale.mockReturnValue(true)
    renderHook(() => useDashboardRefresh())
    
    jest.advanceTimersByTime(30000)
    expect(mockRefresh).toHaveBeenCalledTimes(2)
    
    jest.advanceTimersByTime(30000)
    expect(mockRefresh).toHaveBeenCalledTimes(3)
  })

  it('should not refresh if data is not stale during auto-refresh', () => {
    mockIsStale.mockReturnValue(false)
    renderHook(() => useDashboardRefresh())
    
    jest.advanceTimersByTime(30000)
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('should refresh on visibility change if data is stale', () => {
    mockIsStale.mockReturnValue(true)
    renderHook(() => useDashboardRefresh())
    
    // Clear initial refresh call
    mockRefresh.mockClear()
    
    // Simulate visibility change
    act(() => {
      Object.defineProperty(document, 'visibilityState', {
        value: 'visible',
        writable: true
      })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })

  it('should refresh on window focus if data is stale', () => {
    mockIsStale.mockReturnValue(true)
    renderHook(() => useDashboardRefresh())
    
    // Clear initial refresh call
    mockRefresh.mockClear()
    
    // Simulate window focus
    act(() => {
      window.dispatchEvent(new Event('focus'))
    })
    
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })

  it('should clean up on unmount', () => {
    const { unmount } = renderHook(() => useDashboardRefresh())
    
    const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener')
    const windowRemoveEventListenerSpy = jest.spyOn(window, 'removeEventListener')
    
    unmount()
    
    expect(removeEventListenerSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
    expect(windowRemoveEventListenerSpy).toHaveBeenCalledWith('focus', expect.any(Function))
  })
}) 