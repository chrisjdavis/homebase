import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { PendingInvitationsCard } from '../PendingInvitationsCard'
import { useDashboardStore } from '@/store/dashboard-store'

jest.mock('@/store/dashboard-store')
const mockUseDashboardStore = useDashboardStore as jest.MockedFunction<typeof useDashboardStore>

describe('PendingInvitationsCard', () => {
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

    render(<PendingInvitationsCard />)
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

    render(<PendingInvitationsCard />)
    expect(screen.getByText('Failed to load invitations.')).toBeInTheDocument()
  })

  it('renders pending invitations count', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        pendingInvitations: 3,
        completedTasks: 5,
        openTasks: 10,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
        projectPulses: [],
        connectedGitHubRepos: 1,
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
    
    render(<PendingInvitationsCard />)
    
    // Check if title is rendered
    expect(screen.getByText('Pending Invitations')).toBeInTheDocument()
    
    // Check if count is rendered
    expect(screen.getByText('3')).toBeInTheDocument()
    
    // Check if label is rendered
    expect(screen.getByText('Outstanding team invites')).toBeInTheDocument()
  })

  it('shows check mark when no pending invitations', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        pendingInvitations: 0,
        completedTasks: 5,
        openTasks: 10,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
        projectPulses: [],
        connectedGitHubRepos: 1,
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
    
    render(<PendingInvitationsCard />)
    
    // Check if count is rendered
    expect(screen.getByText('0')).toBeInTheDocument()
    
    // Check if check mark icon is present
    const checkIcon = screen.getByTestId('check-circle-icon')
    expect(checkIcon).toBeInTheDocument()
    expect(checkIcon).toHaveClass('text-green-500')
  })
}) 