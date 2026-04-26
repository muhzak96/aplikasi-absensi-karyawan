import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword, generateToken, generateDeviceFingerprint } from '@/lib/auth'

// Simple in-memory rate limiter
const attempts: Map<string, { count: number; resetAt: number }> = new Map()
const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
    let record = attempts.get(ip)
    const now = Date.now()
    if (record && record.resetAt > now) {
      if (record.count >= MAX_ATTEMPTS) {
        return NextResponse.json({ error: 'Too many failed attempts. Try again later.' }, { status: 429 })
      }
    } else {
      record = { count: 0, resetAt: now + LOCKOUT_MS }
      attempts.set(ip, record)
    }

    const body = await request.json()
    const { nik, password } = body

    if (!nik || !password) {
      return NextResponse.json({ error: 'NIK and password required' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { nik },
      select: {
        id: true,
        name: true,
        email: true,
        nik: true,
        password: true,
        role: { select: { name: true } },
        deviceFingerprint: true,
        pendingDeviceFp: true,
        deviceChangeToken: true,
        deviceChangeExp: true,
      },
    })

    if (!user) {
      record.count++
      attempts.set(ip, record)
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const valid = await comparePassword(password, user.password)
    if (!valid) {
      record.count++
      attempts.set(ip, record)
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    attempts.delete(ip)

    const userAgent = request.headers.get('user-agent') ?? ''
    const requestFp = generateDeviceFingerprint(userAgent, ip)
    const roleName = user.role?.name ?? 'karyawan'

    // Device binding logic
    if (user.deviceFingerprint) {
      if (user.deviceFingerprint !== requestFp) {
        // New device: require confirmation
        const token = generateToken({ userId: user.id, role: roleName })
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
        await prisma.user.update({
          where: { id: user.id },
          data: {
            pendingDeviceFp: requestFp,
            deviceChangeToken: token,
            deviceChangeExp: expiresAt,
          },
        })
        await sendDeviceConfirmationEmail(user.email, token)
        return NextResponse.json(
          { error: 'New device detected. Confirmation email sent.', needsConfirmation: true },
          { status: 403 }
        )
      }
    } else {
      // First login: bind device
      await prisma.user.update({
        where: { id: user.id },
        data: { deviceFingerprint: requestFp },
      })
      await prisma.deviceLog.create({
        data: {
          userId: user.id,
          fingerprint: requestFp,
          ip: ip,
          userAgent,
          action: 'login',
        },
      })
    }

    const token = generateToken({ userId: user.id, role: roleName, fingerprint: requestFp })

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        nik: user.nik,
        role: roleName,
      },
    })

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    })
    response.cookies.set('device_fp', requestFp, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function sendDeviceConfirmationEmail(email: string, token: string) {
  console.log(`[Email] Confirmation link: ${process.env.NEXT_PUBLIC_APP_URL}/confirm-device?token=${token}`)
}
