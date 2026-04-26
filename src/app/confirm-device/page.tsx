'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

export default function ConfirmDevicePage() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(token ? 'loading' : 'error')
  const [message, setMessage] = useState(token ? '' : 'Token tidak valid')

  useEffect(() => {
    if (!token) return

    const confirm = async () => {
      try {
        const res = await fetch(`/api/auth/confirm-device?token=${token}`)
        const data = await res.json()
        if (res.ok) {
          setStatus('success')
          setMessage('Device berhasil dikonfirmasi. Anda dapat login sekarang.')
        } else {
          setStatus('error')
          setMessage(data.error || 'Konfirmasi gagal')
        }
      } catch {
        setStatus('error')
        setMessage('Network error')
      }
    }

    confirm()
  }, [token])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow max-w-md w-full">
        <h1 className="text-2xl font-bold mb-4">Konfirmasi Device</h1>
        {status === 'loading' && <p>Memproses...</p>}
        {status === 'success' && <p className="text-green-600">{message}</p>}
        {status === 'error' && <p className="text-red-600">{message}</p>}
        {status !== 'loading' && (
          <a href="/login" className="mt-4 inline-block text-blue-600 hover:underline">
            Kembali ke Login
          </a>
        )}
      </div>
    </div>
  )
}
