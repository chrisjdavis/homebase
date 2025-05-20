import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { WorkSummaryCard } from '../WorkSummaryCard'
import { useDashboardStore } from '@/store/dashboard-store'

jest.mock('@/store/dashboard-store')
const mockUseDashboardStore = useDashboardStore as jest.MockedFunction<typeof useDashboardStore>

describe('WorkSummaryCard', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows loading state', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: null,
      isLoading: true,
      error: null,
      lastUpdated: null,
      setStats: jest.fn(),
      setError: jest.fn(),
      setLoading: jest.fn(),
      clearStats: jest.fn()
    })

    render(<WorkSummaryCard />)
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('shows error state', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: null,
      isLoading: false,
      error: new Error('Failed to fetch'),
      lastUpdated: null,
      setStats: jest.fn(),
      setError: jest.fn(),
      setLoading: jest.fn(),
      clearStats: jest.fn()
    })

    render(<WorkSummaryCard />)
    expect(screen.getByText('Failed to load work summary.')).toBeInTheDocument()
  })

  it('renders work summary stats correctly', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        completedTasks: 5,
        openTasks: 10,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
        projectPulses: [],
        connectedGitHubRepos: 1,
        pendingInvitations: 0,
        recentActivity: []
      },
      isLoading: false,
      error: null,
      lastUpdated: Date.now(),
      setStats: jest.fn(),
      setError: jest.fn(),
      setLoading: jest.fn(),
      clearStats: jest.fn()
    })
    
    render(<WorkSummaryCard />)
    
    // Check if title is rendered
    expect(screen.getByText('Work Summary (This Week)')).toBeInTheDocument()
    
    // Check if stats are rendered correctly
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('15')).toBeInTheDocument()
    
    // Check if labels are rendered
    expect(screen.getByText('Completed Tasks')).toBeInTheDocument()
    expect(screen.getByText('Open Tasks')).toBeInTheDocument()
    expect(screen.getByText('Total Commits')).toBeInTheDocument()
  })

  it('handles null openTasks gracefully', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        completedTasks: 5,
        openTasks: null,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
        projectPulses: [],
        connectedGitHubRepos: 1,
        pendingInvitations: 0,
        recentActivity: []
      },
      isLoading: false,
      error: null,
      lastUpdated: Date.now(),
      setStats: jest.fn(),
      setError: jest.fn(),
      setLoading: jest.fn(),
      clearStats: jest.fn()
    })
    
    render(<WorkSummaryCard />)
    expect(screen.getByText('0')).toBeInTheDocument()
  })
}) 