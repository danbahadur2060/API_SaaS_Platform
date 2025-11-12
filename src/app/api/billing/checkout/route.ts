import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createCheckoutSession, STRIPE_PLANS } from '@/lib/stripe'
import { z } from 'zod'

const checkoutSchema = z.object({
  plan: z.enum(['STARTER','PRO','ENTERPRISE']),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { plan } = checkoutSchema.parse(body)

    const priceId = STRIPE_PLANS[plan].priceId
    if (!priceId) {
      return NextResponse.json(
        { error: `Stripe price id not set for plan ${plan}. Please configure STRIPE_${plan}_PRICE_ID in your environment.` },
        { status: 400 }
      )
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    
    const checkoutSession = await createCheckoutSession(
      session.user.id,
      priceId,
      `${appUrl}/dashboard/billing?success=true`,
      `${appUrl}/dashboard/billing?canceled=true`
    )

    return NextResponse.json({ url: checkoutSession.url })
  } catch (error: any) {
    console.error('Checkout error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
