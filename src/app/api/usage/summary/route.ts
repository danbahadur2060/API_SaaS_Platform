import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const usageCol = await getCollection('usagerecords')
    const projectsCol = await getCollection('projects')

    const since = new Date()
    since.setUTCDate(1)
    since.setUTCHours(0, 0, 0, 0)

    const [callsThisMonth, projectsCount] = await Promise.all([
      usageCol.countDocuments({ userId: session.user.id, createdAt: { $gte: since } }),
      projectsCol.countDocuments({ userId: session.user.id }),
    ])

    const subscriptionsCol = await getCollection('subscriptions')
    const sub = await subscriptionsCol.findOne({ userId: session.user.id })
    const plan = (sub?.plan as string) || 'FREE'

    const LIMITS: Record<string, { apiCalls: number; projects: number | -1 }> = {
      FREE: { apiCalls: 100, projects: 1 },
      STARTER: { apiCalls: 10000, projects: 5 },
      PRO: { apiCalls: 100000, projects: 20 },
      ENTERPRISE: { apiCalls: 1000000, projects: -1 },
    }

    const limits = LIMITS[plan] || LIMITS.FREE

    return NextResponse.json({
      plan,
      usage: {
        apiCallsMonth: callsThisMonth,
        projectsCount,
      },
      limits,
    })
  } catch (e) {
    console.error('usage summary error', e)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
