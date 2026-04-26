import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const token = searchParams.get('token')
  if (!token) {
    return NextResponse.json({ error: 'Token required' }, { status: 400 })
  }

  const payload = await verifyToken(token)
  if (!payload) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { pendingDeviceFp: true, deviceChangeToken: true },
  })

  if (!user || user.deviceChangeToken !== token) {
    return NextResponse.json({ error: 'Token mismatch' }, { status: 400 })
  }

  await prisma.user.update({
    where: { id: payload.userId },
    data: {
      deviceFingerprint: user.pendingDeviceFp ?? '',
      pendingDeviceFp: null,
      deviceChangeToken: null,
      deviceChangeExp: null,
    },
  })

  await prisma.deviceLog.create({
    data: {
      userId: payload.userId,
      fingerprint: user.pendingDeviceFp ?? '',
      ip: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '',
      userAgent: request.headers.get('user-agent') ?? '',
      action: 'device_confirmed',
    },
  })

  return NextResponse.json({ message: 'Device confirmed successfully' })
}
