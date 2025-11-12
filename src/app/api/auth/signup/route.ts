import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getCollection } from '@/lib/mongodb'
import { createStripeCustomer } from '@/lib/stripe'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, name } = signupSchema.parse(body)

    // Check if user already exists
    const users = await getCollection('users')
    const existingUser = await users.findOne({ email })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const now = new Date()
    const insert = await users.insertOne({
      email,
      password: hashedPassword,
      name: name || null,
      role: 'USER',
      createdAt: now,
      updatedAt: now,
    })

    const user = { id: String(insert.insertedId), email, name }

    // Create Stripe customer and subscription
    await createStripeCustomer(user.id, email, name)

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Signup error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
