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

    // Get all users
    const allUsers = await users.find({}).sort({ createdAt: -1 }).limit(100).toArray()

    // Enrich with project count for each user
    const enrichedUsers = await Promise.all(
      allUsers.map(async (user) => {
        const userId = String(user._id)
        const projectCount = await projects.countDocuments({ userId })

        return {
          id: userId,
          email: user.email,
          name: user.name || null,
          role: user.role || 'USER',
          plan: user.plan || 'FREE',
          status: user.status || 'ACTIVE',
          createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
          lastLogin: user.lastLogin?.toISOString() || null,
          projects: projectCount,
          apiCalls: user.apiCalls || 0, // You would track this in analytics
        }
      })
    )

    return NextResponse.json({ users: enrichedUsers })
  } catch (error) {
    console.error('Error fetching admin users:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
