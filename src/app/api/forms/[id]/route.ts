import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// PATCH /api/forms/[id]
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  // @ts-ignore
  const user = (request as any).user
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['manajemen', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const { action } = body
  if (!['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  const formId = parseInt(params.id)
  const form = await prisma.form.findUnique({ where: { id: formId } })
  if (!form) {
    return NextResponse.json({ error: 'Form not found' }, { status: 404 })
  }

  const updated = await prisma.form.update({
    where: { id: formId },
    data: {
      formStatus: action === 'approve' ? 'approved' : 'rejected',
      approvedBy: user.id,
      approvedAt: new Date(),
    },
    include: { user: { select: { name: true, nik: true } } },
  })

  return NextResponse.json({ form: updated })
}
