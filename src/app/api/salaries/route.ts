import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/salaries
export async function GET(request: NextRequest) {
  // @ts-ignore
  const user = (request as any).user
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const searchParams = request.nextUrl.searchParams
  const period = searchParams.get('period')
  const all = searchParams.get('all')

  const where: any = {}
  if (all !== 'true' && !['super_admin', 'manajemen'].includes(user.role)) {
    where.userId = user.id
  } else if (user.role === 'karyawan') {
    where.userId = user.id
  }
  if (period) {
    where.period = period
  }

  const salaries = await prisma.salary.findMany({
    where,
    include: {
      user: { select: { name: true, nik: true } },
      details: true,
    },
    orderBy: { period: 'desc' },
  })

  return NextResponse.json({ salaries })
}

// POST /api/salaries (create or update salary)
export async function POST(request: NextRequest) {
  // @ts-ignore
  const user = (request as any).user
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!['manajemen', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const { userId, period, baseSalary, overtime = 0, details = [] } = body

  if (!userId || !period || baseSalary == null) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Compute total deduction and total salary
  const totalDeduction = details.reduce((sum: number, d: any) => sum + (d.amount || 0), 0)
  const total = baseSalary + overtime - totalDeduction

  // Upsert salary based on userId and period (assuming unique constraint combination)
  const existing = await prisma.salary.findFirst({ where: { userId, period } })
  let salary
  if (existing) {
    // Delete old details then create new? Easier: delete and recreate
    await prisma.salaryDetail.deleteMany({ where: { salaryId: existing.id } })
    salary = await prisma.salary.update({
      where: { id: existing.id },
      data: { baseSalary, overtime, total, details: { create: details } },
    })
  } else {
    salary = await prisma.salary.create({
      data: {
        userId,
        period,
        baseSalary,
        overtime,
        total,
        details: { create: details },
      },
    })
  }

  return NextResponse.json({ salary }, { status: 201 })
}
