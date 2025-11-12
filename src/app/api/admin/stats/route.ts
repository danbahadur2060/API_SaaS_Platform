import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const users = await getCollection('users')
    const projects = await getCollection('projects')

    const [totalUsers, totalProjects] = await Promise.all([
      users.countDocuments(),
      projects.countDocuments(),
    ])

    // Get active users (you may want to define "active" based on last login)
    const activeUsers = await users.countDocuments({
      lastLogin: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
    })

    // Mock revenue - you would calculate this from Stripe
    const totalRevenue = 45780

    // Mock API calls - you would get this from analytics collection
    const apiCallsToday = 156789

    // System health check
    let systemHealth: 'healthy' | 'warning' | 'critical' = 'healthy'
    try {
      // Ping database
      await users.findOne({})
      systemHealth = 'healthy'
    } catch (error) {
      systemHealth = 'critical'
    }

    return NextResponse.json({
      totalUsers,
      activeUsers,
      totalRevenue,
      totalProjects,
      apiCallsToday,
      systemHealth,
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
