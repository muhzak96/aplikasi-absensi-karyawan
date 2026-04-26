import { attendanceConfig } from '@/lib/config'
import { prisma } from '@/lib/prisma'

export class GPSValidationService {
  static validate(lat: number, lng: number, userId?: number): { valid: boolean; distance: number } {
    const { officeLocation } = attendanceConfig
    const distance = this.getDistanceFromLatLonInMeters(
      lat,
      lng,
      officeLocation.latitude,
      officeLocation.longitude
    )
    const valid = distance <= officeLocation.radiusMeters
    return { valid, distance }
  }

  static getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3 // Earth radius in meters
    const dLat = this.deg2rad(lat2 - lat1)
    const dLon = this.deg2rad(lon2 - lon1)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  static deg2rad(deg: number): number {
    return deg * (Math.PI / 180)
  }
}
