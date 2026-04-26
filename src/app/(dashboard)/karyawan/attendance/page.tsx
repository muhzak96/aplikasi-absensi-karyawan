'use client'

import { useState } from 'react'

export default function AttendancePage() {
  const [lat, setLat] = useState<number | null>(null)
  const [lng, setLng] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const getLocation = () => {
    if (!navigator.geolocation) {
      setMessage('Geolocation tidak didukung browser ini.')
      return
    }
    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLat(pos.coords.latitude)
        setLng(pos.coords.longitude)
        setLoading(false)
      },
      err => {
        setMessage('Gagal mendapatkan lokasi: ' + err.message)
        setLoading(false)
      }
    )
  }

  const handleCheckIn = async (method: 'gps' | 'face' | 'qr') => {
    if (!lat || !lng) {
      setMessage('Lokasi belum didapat. Klik "Ambil Lokasi" terlebih dahulu.')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      const res = await fetch('/api/attendance/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng, method }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Check-in gagal')
      } else {
        setMessage('Check-in berhasil!')
      }
    } catch (err) {
      setMessage('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Absensi Karyawan</h2>
      <div className="space-y-4">
        <button
          onClick={getLocation}
          disabled={loading}
          className="w-full py-2 px-4 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50"
        >
          {loading ? 'Mendapatkan Lokasi...' : 'Ambil Lokasi Saat Ini'}
        </button>
        {lat && lng && (
          <p className="text-sm text-gray-600">
            Koordinat: {lat.toFixed(6)}, {lng.toFixed(6)}
          </p>
        )}
        <button
          onClick={() => handleCheckIn('gps')}
          disabled={loading || !lat}
          className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          Check-In (GPS)
        </button>
        {/* Face and QR methods would need additional UI (camera, scanner) */}
        <button
          onClick={() => handleCheckIn('face')}
          disabled
          className="w-full py-2 px-4 bg-green-600 text-white rounded opacity-50 cursor-not-allowed"
          title="Belum diimplementasikan"
        >
          Check-In (Face ID) - Coming Soon
        </button>
        <button
          onClick={() => handleCheckIn('qr')}
          disabled
          className="w-full py-2 px-4 bg-purple-600 text-white rounded opacity-50 cursor-not-allowed"
          title="Belum diimplementasikan"
        >
          Check-In (QR Code) - Coming Soon
        </button>
        {message && <p className="text-sm text-red-600">{message}</p>}
      </div>
    </div>
  )
}
