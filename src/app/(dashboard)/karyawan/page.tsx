import { prisma } from '@/lib/prisma'

export default async function KaryawanDashboardPage() {
  // This page will show employee-specific info; user is fetched in layout
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Karyawan Dashboard</h1>
      <p className="text-gray-700">Selamat datang di sistem absensi karyawan.</p>
      {/* Content can be filled with user-specific data later */}
    </div>
  )
}
