import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'
import { aiAdapter } from '@/lib/ai/adapter'
import { enqueueMetering } from '@/lib/queue'
import { getRateLimiter } from '@/lib/rate-limit'
import { z } from 'zod'

const completeSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['system', 'user', 'assistant']),
      content: z.string(),
    })
  ),
  stream: z.boolean().optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get project and verify ownership
    const project = await (await getCollection('projects')).findOne({ id: params.id, userId: session.user.id })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    if (project.status !== 'ACTIVE' && project.status !== 'DRAFT') {
      return NextResponse.json(
        { error: 'Project is not active' },
        { status: 403 }
      )
    }

    // Get user subscription
    const subscription = await (await getCollection('subscriptions')).findOne({ userId: session.user.id })

    if (!subscription) {
      return NextResponse.json(
        { error: 'No subscription found' },
        { status: 403 }
      )
    }

    // Rate limiting
    const rateLimiter = getRateLimiter(subscription.plan)
    const rateLimit = await rateLimiter.checkLimit(session.user.id)

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          resetAt: rateLimit.resetAt,
        },
        { status: 429 }
      )
    }

    const body = await req.json()
    const { messages, stream } = completeSchema.parse(body)

    // Get AI config from project
    const config = project.config as any
    const provider = config?.provider || 'openai'
    const model = config?.model || 'gpt-4-turbo-preview'
    const temperature = config?.temperature || 0.7
    const maxTokens = config?.maxTokens || 1000

    // Create log entry
    await (await getCollection('logs')).insertOne({
      projectId: (project as any).id,
      level: 'INFO',
      message: 'AI completion request',
      metadata: {
        provider,
        model,
        messageCount: messages.length,
      },
      timestamp: new Date(),
    })

    // Call AI adapter
    const response = await aiAdapter.complete({
      provider,
      model,
      messages,
      temperature,
      maxTokens,
      stream,
    })

    // Record usage
    await enqueueMetering({
      userId: session.user.id,
      projectId: project.id,
      type: 'API_CALL',
      quantity: 1,
      metadata: {
        provider,
        model,
        tokens: response.usage.totalTokens,
      },
    })

    await enqueueMetering({
      userId: session.user.id,
      projectId: project.id,
      type: 'TOKENS',
      quantity: response.usage.totalTokens,
      metadata: {
        promptTokens: response.usage.promptTokens,
        completionTokens: response.usage.completionTokens,
      },
    })

    return NextResponse.json({
      content: response.content,
      usage: response.usage,
      model: response.model,
    })
  } catch (error: any) {
    console.error('AI completion error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    // Log error
    try {
      await (await getCollection('logs')).insertOne({
        projectId: params.id,
        level: 'ERROR',
        message: 'AI completion failed',
        metadata: {
          error: error.message,
        },
        timestamp: new Date(),
      })
    } catch (logError) {
      console.error('Failed to log error:', logError)
    }

    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
