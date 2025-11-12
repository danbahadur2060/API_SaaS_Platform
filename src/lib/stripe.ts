import Stripe from 'stripe'
import { getCollection } from './mongodb'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not defined')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  typescript: true,
})

// Stripe Price IDs (these should be created in Stripe Dashboard)
export const STRIPE_PLANS = {
  FREE: {
    name: 'Free',
    priceId: process.env.STRIPE_FREE_PRICE_ID,
    price: 0,
    limits: {
      apiCalls: 100,
      projects: 1,
    },
  },
  STARTER: {
    name: 'Starter',
    priceId: process.env.STRIPE_STARTER_PRICE_ID,
    price: 29,
    limits: {
      apiCalls: 10000,
      projects: 5,
    },
  },
  PRO: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRO_PRICE_ID,
    price: 99,
    limits: {
      apiCalls: 100000,
      projects: 20,
    },
  },
  ENTERPRISE: {
    name: 'Enterprise',
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID,
    price: 499,
    limits: {
      apiCalls: 1000000,
      projects: -1, // unlimited
    },
  },
}

export async function createStripeCustomer(
  userId: string,
  email: string,
  name?: string
) {
  const customer = await stripe.customers.create({
    email,
    name: name || undefined,
    metadata: {
      userId,
    },
  })

  const subscriptions = await getCollection('subscriptions')
  const now = new Date()
  await subscriptions.insertOne({
    userId,
    stripeCustomerId: customer.id,
    status: 'TRIALING',
    plan: 'FREE',
    createdAt: now,
    updatedAt: now,
  })

  return customer
}

export async function createCheckoutSession(
  userId: string,
  priceId: string,
  successUrl: string,
  cancelUrl: string
) {
  const subscription: any = await (await getCollection('subscriptions')).findOne({ userId })

  if (!subscription) {
    throw new Error('No subscription found for user')
  }

  if (!priceId || !priceId.startsWith('price_')) {
    throw new Error('Missing or invalid Stripe price id for plan. Set STRIPE_*_PRICE_ID in your environment.')
  }

  const session = await stripe.checkout.sessions.create({
    customer: subscription.stripeCustomerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    subscription_data: {
      metadata: {
        userId,
      },
    },
  })

  return session
}

export async function createBillingPortalSession(
  customerId: string,
  returnUrl: string
) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })

  return session
}

export async function cancelSubscription(subscriptionId: string) {
  const subscription = await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  })

  return subscription
}

export async function resumeSubscription(subscriptionId: string) {
  const subscription = await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: false,
  })

  return subscription
}

// Usage-based billing
export async function reportUsage(
  subscriptionItemId: string,
  quantity: number,
  timestamp?: number
) {
  const usageRecord = await stripe.subscriptionItems.createUsageRecord(
    subscriptionItemId,
    {
      quantity,
      timestamp: timestamp || Math.floor(Date.now() / 1000),
      action: 'increment',
    }
  )

  return usageRecord
}

export async function getUsageSummary(subscriptionItemId: string) {
  const usageRecords = await stripe.subscriptionItems.listUsageRecordSummaries(
    subscriptionItemId,
    {
      limit: 100,
    }
  )

  return usageRecords
}

// Webhook handler
export async function handleStripeWebhook(event: Stripe.Event) {
  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
      await handleSubscriptionUpdate(event.data.object as Stripe.Subscription)
      break

    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
      break

    case 'invoice.paid':
      await handleInvoicePaid(event.data.object as Stripe.Invoice)
      break

    case 'invoice.payment_failed':
      await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice)
      break

    default:
      console.log(`Unhandled event type: ${event.type}`)
  }
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const userId = subscription.metadata.userId

  if (!userId) {
    console.error('No userId in subscription metadata')
    return
  }

  const plan = Object.entries(STRIPE_PLANS).find(
    ([_, config]) => config.priceId === subscription.items.data[0]?.price.id
  )?.[0] as keyof typeof STRIPE_PLANS | undefined

  await (await getCollection('subscriptions')).updateOne(
    { stripeCustomerId: subscription.customer as string },
    {
      $set: {
        stripeSubscriptionId: subscription.id,
        stripePriceId: subscription.items.data[0]?.price.id,
        status: mapStripeStatus(subscription.status),
        plan: plan || 'FREE',
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        updatedAt: new Date(),
      },
    }
  )
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  await (await getCollection('subscriptions')).updateOne(
    { stripeSubscriptionId: subscription.id },
    { $set: { status: 'CANCELED', plan: 'FREE', updatedAt: new Date() } }
  )
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  console.log(`Invoice paid: ${invoice.id}`)
  // Additional logic for successful payments
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const subscription: any = await (await getCollection('subscriptions')).findOne({
    stripeCustomerId: invoice.customer as string,
  })

  if (subscription) {
    await (await getCollection('subscriptions')).updateOne(
      { _id: subscription._id },
      { $set: { status: 'PAST_DUE', updatedAt: new Date() } }
    )
  }
}

function mapStripeStatus(
  status: Stripe.Subscription.Status
): 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'UNPAID' {
  switch (status) {
    case 'trialing':
      return 'TRIALING'
    case 'active':
      return 'ACTIVE'
    case 'past_due':
      return 'PAST_DUE'
    case 'canceled':
      return 'CANCELED'
    case 'unpaid':
      return 'UNPAID'
    default:
      return 'ACTIVE'
  }
}

export default stripe
