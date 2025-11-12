import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'
import { z } from 'zod'

const addSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'EDITOR', 'VIEWER']).default('EDITOR'),
})

const updateSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'EDITOR', 'VIEWER']),
})

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const projectsCol = await getCollection('projects')
    const membersCol = await getCollection('projectmembers')

    const project = await projectsCol.findOne({ id: params.id })
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    const isOwner = (project as any).userId === session.user.id
    const isMember = await membersCol.findOne({ projectId: params.id, email: session.user.email })
    if (!isOwner && !isMember) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const members = await membersCol.find({ projectId: params.id }).toArray()
    return NextResponse.json({ members })
  } catch (e) {
    console.error('members GET error', e)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const projectsCol = await getCollection('projects')
    const membersCol = await getCollection('projectmembers')
    const project = await projectsCol.findOne({ id: params.id })
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    const isOwner = (project as any).userId === session.user.id
    const isAdmin = await membersCol.findOne({ projectId: params.id, email: session.user.email, role: 'ADMIN' })
    if (!isOwner && !isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await req.json()
    const { email, role } = addSchema.parse(body)

    if (email === session.user.email) {
      return NextResponse.json({ error: 'Cannot add yourself' }, { status: 400 })
    }

    await membersCol.updateOne(
      { projectId: params.id, email },
      { $set: { projectId: params.id, email, role, addedBy: session.user.email, createdAt: new Date() } },
      { upsert: true }
    )

    const members = await membersCol.find({ projectId: params.id }).toArray()
    return NextResponse.json({ members })
  } catch (e: any) {
    console.error('members POST error', e)
    if (e.name === 'ZodError') return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const projectsCol = await getCollection('projects')
    const membersCol = await getCollection('projectmembers')
    const project = await projectsCol.findOne({ id: params.id })
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    const isOwner = (project as any).userId === session.user.id
    const isAdmin = await membersCol.findOne({ projectId: params.id, email: session.user.email, role: 'ADMIN' })
    if (!isOwner && !isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await req.json()
    const { email, role } = updateSchema.parse(body)

    await membersCol.updateOne(
      { projectId: params.id, email },
      { $set: { role } }
    )

    return NextResponse.json({ success: true })
  } catch (e: any) {
    console.error('members PATCH error', e)
    if (e.name === 'ZodError') return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const projectsCol = await getCollection('projects')
    const membersCol = await getCollection('projectmembers')
    const project = await projectsCol.findOne({ id: params.id })
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    const isOwner = (project as any).userId === session.user.id
    const isAdmin = await membersCol.findOne({ projectId: params.id, email: session.user.email, role: 'ADMIN' })
    if (!isOwner && !isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const email = searchParams.get('email')
    if (!email) return NextResponse.json({ error: 'Missing email' }, { status: 400 })

    await membersCol.deleteOne({ projectId: params.id, email })
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('members DELETE error', e)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
