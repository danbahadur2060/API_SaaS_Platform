import { NextRequest, NextResponse } from 'next/server'
import { aiAdapter } from '@/lib/ai/adapter'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    const { provider = 'openai', model, messages, temperature, maxTokens } = body || {}
    if (!model || !messages) {
      return NextResponse.json({ error: 'Missing model or messages' }, { status: 400 })
    }

    const result = await aiAdapter.complete({ provider, model, messages, temperature, maxTokens })
    return NextResponse.json(result)
  } catch (e: any) {
    console.error('playground complete error', e)
    return NextResponse.json({ error: e.message || 'Internal server error' }, { status: 500 })
  }
}
