import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { DashboardActivityCard } from '../DashboardActivityCard'
import { useDashboardStore } from '@/store/dashboard-store'

jest.mock('@/store/dashboard-store')
const mockUseDashboardStore = useDashboardStore as jest.MockedFunction<typeof useDashboardStore>

describe('DashboardActivityCard', () => {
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

    render(<DashboardActivityCard />)
    expect(screen.getByText('Loading activity...')).toBeInTheDocument()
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

    render(<DashboardActivityCard />)
    expect(screen.getByText('Failed to load activity.')).toBeInTheDocument()
  })

  it('shows empty state when no activity', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        activeProjects: 0,
        completedTasks: 0,
        openTasks: 0,
        recentActivity: [],
        totalCommitsThisWeek: 0,
        activeTeamMembers: 0,
        projectPulses: [],
        connectedGitHubRepos: 0,
        pendingInvitations: 0
      },
      isLoading: false,
      error: null,
      lastUpdated: Date.now(),
      setStats: jest.fn(),
      setError: jest.fn(),
      setLoading: jest.fn(),
      clearStats: jest.fn()
    })

    render(<DashboardActivityCard />)
    expect(screen.getByText('No recent activity.')).toBeInTheDocument()
  })

  it('renders activity items correctly', () => {
    const mockActivity = [
      {
        id: '1',
        action: 'created task',
        entityType: 'Task',
        entityId: 'TASK-123',
        createdAt: new Date('2024-05-15T10:00:00Z'),
        user: {
          name: 'John Doe'
        }
      },
      {
        id: '2',
        action: 'added comment',
        entityType: 'Comment',
        entityId: 'COM-456',
        createdAt: new Date('2024-05-15T09:00:00Z'),
        user: {
          name: 'Jane Smith'
        }
      }
    ]

    mockUseDashboardStore.mockReturnValue({
      stats: {
        activeProjects: 2,
        completedTasks: 5,
        openTasks: 10,
        recentActivity: mockActivity,
        totalCommitsThisWeek: 15,
        activeTeamMembers: 3,
        projectPulses: [],
        connectedGitHubRepos: 1,
        pendingInvitations: 0
      },
      isLoading: false,
      error: null,
      lastUpdated: Date.now(),
      setStats: jest.fn(),
      setError: jest.fn(),
      setLoading: jest.fn(),
      clearStats: jest.fn()
    })

    render(<DashboardActivityCard />)

    // Check card title and description
    expect(screen.getByText('Recent Activity')).toBeInTheDocument()
    expect(screen.getByText('Your latest project updates')).toBeInTheDocument()

    // Check first activity item
    expect(screen.getByText('created task')).toBeInTheDocument()
    expect(screen.getByText('Task TASK-123')).toBeInTheDocument()
    expect(screen.getByText(/John Doe/)).toBeInTheDocument()

    // Check second activity item
    expect(screen.getByText('added comment')).toBeInTheDocument()
    expect(screen.getByText('Comment COM-456')).toBeInTheDocument()
    expect(screen.getByText(/Jane Smith/)).toBeInTheDocument()
  })
}) 