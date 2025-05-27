import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { TaskStatus } from '@prisma/client'

interface ActivityMetadata {
  taskId?: string;
  taskTitle?: string;
  documentId?: string;
  documentTitle?: string;
  commitId?: string;
  commitMessage?: string;
  [key: string]: string | undefined;
}

interface DashboardStats {
  tasks: {
    total: number
    completed: number
    overdue: number
  }
  documents: {
    total: number
  }
  recentActivity: Array<{
    id: string
    type: string
    createdAt: string
    user: {
      id: string
      name: string | null
      image: string | null
    }
    project: {
      id: string
      name: string
    }
    metadata: ActivityMetadata
  }>
}

interface ActivityWithRelations {
  id: string;
  type: string;
  createdAt: Date;
  metadata: ActivityMetadata;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  project: {
    id: string;
    name: string;
  };
}

export async function GET() {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Get user's projects
    const projects = await prisma.project.findMany({
      where: {
        members: {
          some: {
            userId
          }
        }
      },
      select: {
        id: true
      }
    })

    const projectIds = projects.map(p => p.id)

    // Fetch all stats in parallel
    const [
      tasksCount,
      completedTasks,
      overdueTasks,
      recentActivity,
      documentsCount
    ] = await Promise.all([
      // Total tasks
      prisma.task.count({
        where: {
          projectId: { in: projectIds }
        }
      }),
      
      // Completed tasks
      prisma.task.count({
        where: {
          projectId: { in: projectIds },
          status: TaskStatus.DONE
        }
      }),

      // Overdue tasks
      prisma.task.count({
        where: {
          projectId: { in: projectIds },
          dueDate: {
            lt: new Date()
          },
          status: {
            not: TaskStatus.DONE
          }
        }
      }),

      // Recent activity
      prisma.auditLog.findMany({
        where: {
          projectId: { in: projectIds }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 10,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true
            }
          },
          project: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }),

      // Documents count
      prisma.projectDocument.count({
        where: {
          projectId: { in: projectIds }
        }
      })
    ])

    const stats: DashboardStats = {
      tasks: {
        total: tasksCount,
        completed: completedTasks,
        overdue: overdueTasks
      },
      documents: {
        total: documentsCount
      },
      recentActivity: recentActivity.map((activity) => ({
        id: activity.id,
        type: activity.entityType,
        createdAt: activity.createdAt.toISOString(),
        user: activity.user,
        project: activity.project || { id: '', name: '' },
        metadata: activity.metadata as ActivityMetadata
      }))
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
} 