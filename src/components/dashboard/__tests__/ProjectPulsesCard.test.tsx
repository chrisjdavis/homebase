import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { ProjectPulsesCard } from '../ProjectPulsesCard'
import { useDashboardStore } from '@/store/dashboard-store'

jest.mock('@/store/dashboard-store')
const mockUseDashboardStore = useDashboardStore as jest.MockedFunction<typeof useDashboardStore>

describe('ProjectPulsesCard', () => {
  const mockPulse = {
    projectId: '1',
    projectName: 'Test Project',
    hasTodayRollup: true,
    pulseTime: '14:30'
  }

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

    render(<ProjectPulsesCard />)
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

    render(<ProjectPulsesCard />)
    expect(screen.getByText('Failed to load project pulses.')).toBeInTheDocument()
  })

  it('renders project pulse with completed status', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        projectPulses: [mockPulse],
        completedTasks: 5,
        openTasks: 10,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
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
    
    render(<ProjectPulsesCard />)
    
    // Check if title is rendered
    expect(screen.getByText('Project Pulses')).toBeInTheDocument()
    
    // Check if project name is rendered
    expect(screen.getByText('Test Project')).toBeInTheDocument()
    
    // Check if completion status is shown
    expect(screen.getByText('✓ Pulse Complete')).toBeInTheDocument()
  })

  it('renders project pulse with scheduled status', () => {
    const scheduledPulse = {
      ...mockPulse,
      hasTodayRollup: false,
      pulseTime: '14:30'
    }
    
    mockUseDashboardStore.mockReturnValue({
      stats: {
        projectPulses: [scheduledPulse],
        completedTasks: 5,
        openTasks: 10,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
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
    
    render(<ProjectPulsesCard />)
    
    // Check if scheduled time is shown
    expect(screen.getByText('Scheduled for today at 2:30 pm')).toBeInTheDocument()
  })

  it('handles empty project pulses', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        projectPulses: [],
        completedTasks: 5,
        openTasks: 10,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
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
    
    render(<ProjectPulsesCard />)
    expect(screen.getByText('No projects found')).toBeInTheDocument()
  })

  it('handles single project pulse as non-array', () => {
    mockUseDashboardStore.mockReturnValue({
      stats: {
        projectPulses: mockPulse,
        completedTasks: 5,
        openTasks: 10,
        totalCommitsThisWeek: 15,
        activeProjects: 2,
        activeTeamMembers: 3,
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
    
    render(<ProjectPulsesCard />)
    expect(screen.getByText('Test Project')).toBeInTheDocument()
  })
}) 