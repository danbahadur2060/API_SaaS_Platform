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

    const { searchParams } = new URL(req.url)
    const range = searchParams.get('range') || '30d'

    const since = new Date()
    const days = range === '7d' ? 7 : range === '90d' ? 90 : 30
    since.setDate(since.getDate() - days)
    since.setHours(0, 0, 0, 0)

    const usageCol = await getCollection('usagerecords')
    const projectsCol = await getCollection('projects')

    // Aggregate usage per day (apiCalls), and tokens
    const pipeline = [
      { $match: { userId: session.user.id, createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          apiCalls: { $sum: 1 },
          tokens: { $sum: { $ifNull: ['$tokens', 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]

    const perDay = await usageCol.aggregate(pipeline).toArray()
    const usageTrends = perDay.map((d: any) => ({ date: d._id, apiCalls: d.apiCalls, tokens: d.tokens }))

    // Basic costAnalysis mock using tokens
    const costAnalysis = [
      { month: 'Oct', cost: 0, savings: 0 },
      { month: 'Nov', cost: 0, savings: 0 },
      { month: 'Dec', cost: 0, savings: 0 },
      { month: 'Jan', cost: 0, savings: 0 },
    ]

    // Model distribution (mock unless you store model in usagerecords)
    const modelDistribution = [
      { name: 'GPT-4', value: 45, color: '#3B82F6' },
      { name: 'GPT-3.5', value: 30, color: '#10B981' },
      { name: 'Claude', value: 20, color: '#F59E0B' },
      { name: 'Other', value: 5, color: '#6B7280' },
    ]

    const performanceMetrics = [
      { hour: '00:00', latency: 120, errors: 2 },
      { hour: '04:00', latency: 95, errors: 1 },
      { hour: '08:00', latency: 145, errors: 3 },
      { hour: '12:00', latency: 180, errors: 5 },
      { hour: '16:00', latency: 165, errors: 4 },
      { hour: '20:00', latency: 140, errors: 2 },
    ]

    // Top projects by usage
    const topPipeline = [
      { $match: { userId: session.user.id, createdAt: { $gte: since } } },
      { $group: { _id: '$projectId', calls: { $sum: 1 }, cost: { $sum: { $ifNull: ['$cost', 0] } } } },
      { $sort: { calls: -1 } },
      { $limit: 5 },
    ]
    const top = await usageCol.aggregate(topPipeline).toArray()
    const projects = await projectsCol
      .find({ id: { $in: top.map((t: any) => t._id).filter(Boolean) } })
      .toArray()
    const nameById = new Map(projects.map((p: any) => [p.id, p.name]))
    const topProjects = top.map((t: any) => ({ name: nameById.get(t._id) || t._id || 'Unknown', calls: t.calls, cost: t.cost || 0 }))

    return NextResponse.json({ usageTrends, costAnalysis, modelDistribution, performanceMetrics, topProjects })
  } catch (e) {
    console.error('analytics route error', e)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
