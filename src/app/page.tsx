import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export default async function HomePage() {
  const token = (await cookies()).get('auth_token')?.value
  if (token) {
    const payload = await verifyToken(token)
    if (payload) {
      // Fetch user to determine role
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { role: { select: { name: true } } },
      })
      const role = user?.role?.name
      if (role === 'super_admin' || role === 'manajemen') {
        redirect('/manajemen/dashboard')
      } else if (role === 'karyawan') {
        redirect('/karyawan/dashboard')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-xl text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Sistem Absensi Karyawan</h1>
        <p className="text-lg text-gray-700 mb-8">
          Aplikasi absensi modern dengan verifikasi GPS, Face ID, dan QR Code.
          Aman, mudah, dan terpercaya.
        </p>
        <div className="flex justify-center space-x-4">
          <Link
            href="/login"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="px-6 py-3 bg-white text-blue-600 border border-blue-600 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            Daftar
          </Link>
        </div>
      </div>
    </div>
  )
}
