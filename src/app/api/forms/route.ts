import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/forms
export async function GET(request: NextRequest) {
  // @ts-ignore
  const user = (request as any).user
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const searchParams = request.nextUrl.searchParams
  const status = searchParams.get('status')
  const own = searchParams.get('own')

  const where: any = {}
  if (status) {
    where.formStatus = status
  }
  if (own === 'true') {
    where.userId = user.id
  }

  const forms = await prisma.form.findMany({
    where,
    include: {
      user: { select: { name: true, nik: true } },
      approver: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ forms })
}

// POST /api/forms (karyawan creates form)
export async function POST(request: NextRequest) {
  // @ts-ignore
  const user = (request as any).user
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { formType, notes, attachmentPath } = body

  if (!formType) {
    return NextResponse.json({ error: 'Form type required' }, { status: 400 })
  }

  const form = await prisma.form.create({
    data: {
      userId: user.id,
      formType,
      notes,
      attachmentPath,
    },
    include: { user: { select: { name: true, nik: true } } },
  })

  return NextResponse.json({ form }, { status: 201 })
}
