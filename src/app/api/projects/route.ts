import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCollection } from '@/lib/mongodb'
import { nanoid } from 'nanoid'
import { z } from 'zod'

const projectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional().nullable(),
  templateId: z.string().optional().nullable(),
  config: z.any().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const projectsCol = await getCollection('projects')
    const templatesCol = await getCollection('templates')
    const usageCol = await getCollection('usagerecords')
    const membersCol = await getCollection('projectmembers')

    // find projects owned by user
    const owned = await projectsCol
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray()

    // find projectIds where user is a collaborator by email
    const memberships = await membersCol
      .find({ email: session.user.email })
      .toArray()
    const memberProjectIds = memberships.map((m: any) => m.projectId)

    const memberProjects = memberProjectIds.length
      ? await projectsCol
          .find({ id: { $in: memberProjectIds } })
          .sort({ createdAt: -1 })
          .toArray()
      : []

    const allProjects = [...owned, ...memberProjects].filter(
      (p, idx, arr) => arr.findIndex((q: any) => q.id === (p as any).id) === idx
    )

    // attach template and usage count
    const results = await Promise.all(
      allProjects.map(async (p: any) => {
        const template = p.templateId
          ? await templatesCol.findOne({ id: p.templateId })
          : null
        const usageCount = await usageCol.countDocuments({ projectId: p.id })
        return { ...p, template, _count: { usageRecords: usageCount } }
      })
    )

    return NextResponse.json({ projects: results })
  } catch (error) {
    console.error('Get projects error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { name, description, templateId, config } = projectSchema.parse(body)

    // Check subscription limits
    const subscriptionsCol = await getCollection('subscriptions')
    const projectsCol = await getCollection('projects')

    const subscription = await subscriptionsCol.findOne({ userId: session.user.id })

    const projectCount = await projectsCol.countDocuments({ userId: session.user.id })

    // For now, simple limit check (enhance based on plan)
    if (!subscription || projectCount >= 100) {
      return NextResponse.json(
        { error: 'Project limit reached' },
        { status: 403 }
      )
    }

    // Get template config if templateId provided
    let projectConfig = config || {}
    const templatesCol = await getCollection('templates')
    if (templateId) {
      const template = await templatesCol.findOne({ id: templateId })
      if (template) {
        projectConfig = (template as any).config
        await templatesCol.updateOne({ id: templateId }, { $inc: { usageCount: 1 } })
      }
    }

    const projectsCol2 = await getCollection('projects')
    const now = new Date()
    const doc = {
      id: `prj_${nanoid(16)}`,
      name,
      description: description || null,
      userId: session.user.id,
      templateId: templateId || null,
      config: projectConfig,
      apiKey: `pk_${nanoid(32)}`,
      publicUrl: `/api/public/${nanoid(16)}`,
      embedCode: generateEmbedCode(nanoid(16)),
      status: 'DRAFT',
      createdAt: now,
      updatedAt: now,
    }
    await projectsCol2.insertOne(doc)

    const template = doc.templateId ? await templatesCol.findOne({ id: doc.templateId }) : null
    const project = { ...doc, template }

    return NextResponse.json({ project }, { status: 201 })
  } catch (error: any) {
    console.error('Create project error:', error)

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

function generateEmbedCode(projectId: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  return `<script src="${appUrl}/embed.js" data-project="${projectId}"></script>`
}
