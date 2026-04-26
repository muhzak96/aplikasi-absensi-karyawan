import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const attempts: Map<string, { count: number; resetAt: number }> = new Map()
const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000

export const runtime = 'nodejs'

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp
  return 'unknown'
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Public routes
  const publicPaths = ['/login', '/register', '/api/auth/login', '/api/auth/register', '/api/auth/confirm-device']
  const isStatic = path.startsWith('/_next') || path.includes('.')
  if (publicPaths.some(p => path.startsWith(p)) || isStatic) {
    return NextResponse.next()
  }

  // Rate limiting for login
  if (path.includes('/api/auth/login') && request.method === 'POST') {
    const ip = getClientIp(request)
    let record = attempts.get(ip)
    const now = Date.now()
    if (record && record.resetAt > now) {
      if (record.count >= MAX_ATTEMPTS) {
        return new NextResponse(JSON.stringify({ error: 'Too many failed attempts. Try again later.' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        })
      }
    } else {
      record = { count: 0, resetAt: now + LOCKOUT_MS }
      attempts.set(ip, record)
    }
  }

  // Get token
  const token = request.cookies.get('auth_token')?.value
  if (!token) return redirectToLogin(request)

  const payload = await verifyToken(token)
  if (!payload) return redirectToLogin(request)

  // Fetch user
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      role: { select: { name: true } },
      name: true,
      deviceFingerprint: true,
      pendingDeviceFp: true,
      deviceChangeToken: true,
      deviceChangeExp: true,
    },
  })

  if (!user) return redirectToLogin(request)

  const roleName = user.role?.name

  // Device check
  const requestFp = request.cookies.get('device_fp')?.value
  const storedFp = user.deviceFingerprint
  const pendingFp = user.pendingDeviceFp

  if (pendingFp && requestFp && requestFp !== storedFp) {
    return new NextResponse(JSON.stringify({ error: 'Device change pending confirmation.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  if (storedFp && requestFp && storedFp !== requestFp) {
    await prisma.deviceLog.create({
      data: {
        userId: user.id,
        fingerprint: requestFp ?? '',
        ip: getClientIp(request),
        userAgent: request.headers.get('user-agent') ?? '',
        action: 'denied',
      },
    })
    return new NextResponse(JSON.stringify({ error: 'Device mismatch. Please login again.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Role-based access
  const isManajemenPath = path.startsWith('/manajemen')
  const isKaryawanPath = path.startsWith('/karyawan')

  if (isManajemenPath && !['manajemen', 'super_admin'].includes(roleName ?? '')) {
    return new NextResponse('Forbidden', { status: 403 })
  }
  if (isKaryawanPath && !['karyawan', 'super_admin'].includes(roleName ?? '')) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // Attach user to request
  ;(request as any).user = user

  return NextResponse.next()
}

function redirectToLogin(request: NextRequest): NextResponse {
  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set('callbackUrl', request.nextUrl.pathname)
  return NextResponse.redirect(loginUrl)
}
