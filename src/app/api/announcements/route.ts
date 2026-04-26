import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/announcements
export async function GET() {
  const announcements = await prisma.announcement.findMany({
    orderBy: { publishAt: 'desc' },
    include: { creator: { select: { name: true } } },
  })
  return NextResponse.json({ announcements })
}

// POST /api/announcements
export async function POST(request: NextRequest) {
  // @ts-ignore
  const user = (request as any).user
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['manajemen', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const { title, body: content, publishAt, expiresAt } = body

  if (!title || !content || !publishAt) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const announcement = await prisma.announcement.create({
    data: {
      title,
      body: content,
      publishAt: new Date(publishAt),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      createdBy: user.id,
    },
    include: { creator: { select: { name: true } } },
  })

  return NextResponse.json({ announcement }, { status: 201 })
}
