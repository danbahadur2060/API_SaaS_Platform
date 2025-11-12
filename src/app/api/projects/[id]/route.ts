import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'
import { z } from 'zod'

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED']).optional(),
  config: z.any().optional(),
})

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const projectsCol = await getCollection('projects')
    const templatesCol = await getCollection('templates')
    const deploymentsCol = await getCollection('deployments')
    const logsCol = await getCollection('logs')
    const membersCol = await getCollection('projectmembers')

    // load project and check access (owner or collaborator)
    const project = await projectsCol.findOne({ id: params.id })
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const isOwner = (project as any).userId === session.user.id
    const isMember = await membersCol.findOne({ projectId: params.id, email: session.user.email })
    if (!isOwner && !isMember) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const template = (project as any).templateId
      ? await templatesCol.findOne({ id: (project as any).templateId })
      : null
    const deployments = await deploymentsCol
      .find({ projectId: params.id })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray()
    const logs = await logsCol
      .find({ projectId: params.id })
      .sort({ timestamp: -1 })
      .limit(50)
      .toArray()
    ;(project as any).template = template
    ;(project as any).deployments = deployments
    ;(project as any).logs = logs

    return NextResponse.json({ project })
  } catch (error) {
    console.error('Get project error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const data = updateSchema.parse(body)

    const projectsCol = await getCollection('projects')
    const membersCol = await getCollection('projectmembers')
    const project = await projectsCol.findOne({ id: params.id })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const isOwner = (project as any).userId === session.user.id
    const isAdminMember = await membersCol.findOne({ projectId: params.id, email: session.user.email, role: 'ADMIN' })
    if (!isOwner && !isAdminMember) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await (await getCollection('projects')).updateOne(
      { id: params.id },
      { $set: { ...data, updatedAt: new Date() } }
    )
    const updated = await (await getCollection('projects')).findOne({ id: params.id })

    return NextResponse.json({ project: updated })
  } catch (error: any) {
    console.error('Update project error:', error)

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

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const projectsCol = await getCollection('projects')
    const project = await projectsCol.findOne({ id: params.id })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Only owner can delete
    if ((project as any).userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await (await getCollection('projects')).deleteOne({ id: params.id })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete project error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
