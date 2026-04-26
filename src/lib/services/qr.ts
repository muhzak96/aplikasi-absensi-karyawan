import QRCode from 'qrcode'
import { v4 as uuidv4 } from 'uuid'
import { prisma } from '@/lib/prisma'
import { attendanceConfig } from '@/lib/config'

export class QRCodeService {
  /**
   * Generate a signed QR code token valid for N minutes
   */
  static async generateToken(userId: number): Promise<string> {
    const expiresAt = new Date(Date.now() + attendanceConfig.qrRotationMinutes * 60 * 1000)
    const token = uuidv4()
    // Store token in DB with expiration and user
    await prisma.deviceLog.create({
      data: {
        userId,
        fingerprint: token,
        ip: '', // will be filled on scan
        userAgent: '',
        action: 'qr_generated',
      },
    })
    // Return a signed token (in production, sign with JWT secret)
    const payload = { token, userId, exp: expiresAt.getTime() }
    // For simplicity, return JSON string as QR content
    return Buffer.from(JSON.stringify(payload)).toString('base64')
  }

  /**
   * Verify a scanned QR token
   */
  static async verifyToken(tokenString: string, ip: string, userAgent: string): Promise<{ valid: boolean; userId?: number }> {
    try {
      const json = Buffer.from(tokenString, 'base64').toString()
      const payload = JSON.parse(json)
      const { token, userId, exp } = payload
      const now = Date.now()
      if (now > exp) return { valid: false }

      // Check if token exists in device_logs and not used yet
      const log = await prisma.deviceLog.findFirst({
        where: { fingerprint: token, userId, action: 'qr_generated' },
        orderBy: { createdAt: 'desc' },
      })
      if (!log) return { valid: false }

      // Mark token as used (optional: update action)
      await prisma.deviceLog.update({
        where: { id: log.id },
        data: { action: 'qr_used', ip, userAgent },
      })

      return { valid: true, userId }
    } catch {
      return { valid: false }
    }
  }
}
