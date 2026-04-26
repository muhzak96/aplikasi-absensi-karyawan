import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { GPSValidationService } from '@/lib/services/gps'
import { FaceRecognitionService } from '@/lib/services/face'
import { QRCodeService } from '@/lib/services/qr'

export async function POST(request: NextRequest) {
  try {
    // Get user from middleware (attached to request)
    // @ts-ignore
    const user = (request as any).user
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { lat, lng, method, faceImage, qrToken } = body

    // Validate method
    if (!['gps', 'face', 'qr'].includes(method)) {
      return NextResponse.json({ error: 'Invalid method' }, { status: 400 })
    }

    // GPS validation for all methods? Typically GPS check is mandatory regardless of method. We'll validate location.
    let gpsDistance: number | null = null
    let gpsValid = true
    if (lat != null && lng != null) {
      const result = GPSValidationService.validate(lat, lng, user.id)
      gpsDistance = result.distance
      gpsValid = result.valid
      if (!gpsValid) {
        return NextResponse.json({ error: 'Location out of allowed radius', distance: gpsDistance }, { status: 400 })
      }
    } else {
      // If no coordinates provided, maybe reject? For simplicity, allow if method is qr? Usually GPS still required.
      return NextResponse.json({ error: 'GPS coordinates required' }, { status: 400 })
    }

    // Additional verification based on method
    let faceScore: number | null = null
    let barcodeUsed = false

    if (method === 'face') {
      if (!faceImage) {
        return NextResponse.json({ error: 'Face image required' }, { status: 400 })
      }
      // Convert base64 to buffer
      const imgBuffer = Buffer.from(faceImage, 'base64')
      const result = await FaceRecognitionService.verify(user.id, imgBuffer)
      faceScore = result.score
      if (!result.verified) {
        return NextResponse.json({ error: 'Face verification failed', score: faceScore }, { status: 400 })
      }
    } else if (method === 'qr') {
      if (!qrToken) {
        return NextResponse.json({ error: 'QR token required' }, { status: 400 })
      }
      const result = await QRCodeService.verifyToken(qrToken, request.headers.get('x-forwarded-for') ?? '', request.headers.get('user-agent') ?? '')
      if (!result.valid || result.userId !== user.id) {
        return NextResponse.json({ error: 'Invalid QR token' }, { status: 400 })
      }
      barcodeUsed = true
    }

    // Create attendance record
    const attendance = await prisma.attendance.create({
      data: {
        userId: user.id,
        checkIn: new Date(),
        method,
        lat,
        lng,
        faceVerified: method === 'face',
        barcodeUsed,
        verification: {
          create: {
            gpsDistance,
            faceScore: method === 'face' ? faceScore ?? null : null,
            barcodeCode: method === 'qr' ? qrToken : null,
          },
        },
      },
      include: { verification: true },
    })

    // Recompute total salary? Not needed here.

    return NextResponse.json({ message: 'Check-in successful', attendance }, { status: 201 })
  } catch (error) {
    console.error('Check-in error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
