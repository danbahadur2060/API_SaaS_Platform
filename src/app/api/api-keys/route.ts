import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'
import { nanoid } from 'nanoid'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, scopes, rateLimit, expiresIn } = await req.json()

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const apiKey = {
      id: nanoid(),
      key: `sk_${nanoid(32)}`,
      userId: session.user.id,
      name: name.trim(),
      scopes: scopes || ['read'],
      rateLimit: rateLimit || 100,
      expiresAt:
        expiresIn === '0' || !expiresIn
          ? null
          : new Date(Date.now() + parseInt(expiresIn) * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      lastUsed: null,
      isActive: true,
    }

    const apiKeys = await getCollection('api_keys')
    await apiKeys.insertOne(apiKey)

    return NextResponse.json({ key: apiKey }, { status: 201 })
  } catch (error) {
    console.error('Error creating API key:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const apiKeys = await getCollection('api_keys')
    const keys = await apiKeys
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ keys })
  } catch (error) {
    console.error('Error fetching API keys:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
