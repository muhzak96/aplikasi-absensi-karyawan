import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, comparePassword, generateToken, generateDeviceFingerprint } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nik, name, email, password } = body

    if (!nik || !name || !email || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const existing = await prisma.user.findFirst({ where: { OR: [{ nik }, { email }] } })
    if (existing) {
      return NextResponse.json({ error: 'NIK or email already registered' }, { status: 409 })
    }

    const hashed = await hashPassword(password)
    const user = await prisma.user.create({
      data: {
        nik,
        name,
        email,
        password: hashed,
        roleId: (await prisma.role.findFirst({ where: { name: 'karyawan' } }))?.id ?? 1, // default to karyawan role
        emailVerifiedAt: null,
      },
    })

    // Automatically log in after registration? Or redirect to login.
    // Return user info without password
    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({ user: userWithoutPassword, message: 'Registration successful' }, { status: 201 })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
