import Queue, { Job } from 'bull'
import { getCollection } from './mongodb'

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379'

// Queue for AI completions
export const aiQueue = new Queue('ai-completions', REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: false,
  },
})

// Queue for webhooks
export const webhookQueue = new Queue('webhooks', REDIS_URL, {
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 100,
    removeOnFail: false,
  },
})

// Queue for usage metering
export const meteringQueue = new Queue('metering', REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'fixed',
      delay: 5000,
    },
    removeOnComplete: 1000,
    removeOnFail: false,
  },
})

export interface AIJobData {
  projectId: string
  userId: string
  messages: any[]
  config: any
}

export interface WebhookJobData {
  webhookId: string
  eventType: string
  payload: any
}

export interface MeteringJobData {
  userId: string
  projectId: string
  type: 'API_CALL' | 'TOKENS' | 'EMBEDDINGS' | 'STORAGE'
  quantity: number
  metadata?: any
}

// Add job to queue
export async function enqueueAIJob(data: AIJobData) {
  return aiQueue.add('complete', data, {
    priority: 1,
  })
}

export async function enqueueWebhook(data: WebhookJobData) {
  return webhookQueue.add('deliver', data, {
    priority: 2,
  })
}

export async function enqueueMetering(data: MeteringJobData) {
  return meteringQueue.add('record', data, {
    priority: 3,
  })
}

// Process AI jobs
aiQueue.process('complete', async (job: Job<AIJobData>) => {
  console.log(`Processing AI job ${job.id}`)
  
  // This would be processed by the worker service
  // For now, just mark as complete
  return { status: 'queued', jobId: job.id }
})

// Process webhook deliveries
webhookQueue.process('deliver', async (job: Job<WebhookJobData>) => {
  const { webhookId, eventType, payload } = job.data

  try {
    const webhooks = await getCollection('webhooks')
    const webhook: any = await webhooks.findOne({ id: webhookId })

    if (!webhook || !webhook.active) {
      return { status: 'skipped', reason: 'webhook inactive' }
    }

    // Create delivery record
    const deliveries = await getCollection('webhookdeliveries')
    const deliveryInsert = await deliveries.insertOne({
      webhookId,
      eventType,
      payload,
      status: 'pending',
      attempts: job.attemptsMade + 1,
      lastAttempt: new Date(),
      createdAt: new Date(),
    })
    const delivery = { id: String(deliveryInsert.insertedId) }

    // Send webhook
    const response = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': webhook.secret,
        'X-Event-Type': eventType,
      },
      body: JSON.stringify(payload),
    })

    const responseData = await response.json().catch(() => ({}))

    // Update delivery record
    await (await getCollection('webhookdeliveries')).updateOne(
      { _id: new (await import('mongodb')).ObjectId(delivery.id) },
      { $set: { status: response.ok ? 'success' : 'failed', response: responseData } }
    )

    if (!response.ok) {
      throw new Error(`Webhook delivery failed: ${response.statusText}`)
    }

    return { status: 'success', deliveryId: delivery.id }
  } catch (error: any) {
    console.error(`Webhook delivery error:`, error)
    throw error
  }
})

// Process usage metering
meteringQueue.process('record', async (job: Job<MeteringJobData>) => {
  const { userId, projectId, type, quantity, metadata } = job.data

  try {
    await (await getCollection('usagerecords')).insertOne({
      userId,
      projectId,
      type,
      quantity,
      metadata,
      timestamp: new Date(),
    })

    return { status: 'recorded' }
  } catch (error: any) {
    console.error('Metering error:', error)
    throw error
  }
})

// Event listeners
aiQueue.on('completed', (job) => {
  console.log(`AI job ${job.id} completed`)
})

aiQueue.on('failed', (job, err) => {
  console.error(`AI job ${job?.id} failed:`, err)
})

webhookQueue.on('completed', (job) => {
  console.log(`Webhook job ${job.id} completed`)
})

webhookQueue.on('failed', (job, err) => {
  console.error(`Webhook job ${job?.id} failed:`, err)
})

export default {
  aiQueue,
  webhookQueue,
  meteringQueue,
}
