import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'
import { nanoid } from 'nanoid'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const apiKeys = await getCollection('api_keys')
    
    // Find the existing key
    const existingKey = await apiKeys.findOne({
      id: params.id,
      userId: session.user.id,
    })

    if (!existingKey) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 })
    }

    // Generate new key
    const newKey = `sk_${nanoid(32)}`

    // Update with new key
    const result = await apiKeys.findOneAndUpdate(
      { id: params.id, userId: session.user.id },
      {
        $set: {
          key: newKey,
          updatedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    )

    return NextResponse.json({ key: result })
  } catch (error) {
    console.error('Error rotating API key:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
