import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { TeamProjectsCard } from '../TeamProjectsCard'
import { useDashboardStore } from '@/store/dashboard-store'

jest.mock('@/store/dashboard-store')
const mockUseDashboardStore = useDashboardStore as jest.MockedFunction<typeof useDashboardStore>

describe('TeamProjectsCard', () => {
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

    render(<TeamProjectsCard />)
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

    render(<TeamProjectsCard />)
    expect(screen.getByText('Failed to load team and project stats.')).toBeInTheDocument()
  })

  it('renders team and project stats correctly', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        activeTeamMembers: 5,
        activeProjects: 3,
        connectedGitHubRepos: 2,
        completedTasks: 10,
        openTasks: 15,
        totalCommitsThisWeek: 20,
        pendingInvitations: 0,
        projectPulses: [],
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
    
    render(<TeamProjectsCard />)
    
    // Check if title is rendered
    expect(screen.getByText('Team & Projects')).toBeInTheDocument()
    
    // Check if stats are rendered correctly
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    
    // Check if labels are rendered
    expect(screen.getByText('Active Team Members')).toBeInTheDocument()
    expect(screen.getByText('Active Projects')).toBeInTheDocument()
    expect(screen.getByText('Connected Repos')).toBeInTheDocument()
  })
}) 