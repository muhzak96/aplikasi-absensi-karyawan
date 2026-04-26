import { prisma } from '@/lib/prisma'

export default async function ManajemenDashboardPage() {
  // Fetch aggregated stats
  const totalEmployees = await prisma.user.count({ where: { role: { name: 'karyawan' } } })
  const todayAttendance = await prisma.attendance.count({
    where: { checkIn: { gte: new Date(new Date().setHours(0,0,0,0)) } },
  })
  const pendingForms = await prisma.form.count({ where: { formStatus: 'pending' } })
  const activeAnnouncements = await prisma.announcement.count({
    where: { publishAt: { lte: new Date() }, expiresAt: { gt: new Date() } },
  })

  const stats = [
    { label: 'Total Karyawan', value: totalEmployees, color: 'bg-blue-500' },
    { label: 'Absen Hari Ini', value: todayAttendance, color: 'bg-green-500' },
    { label: 'Formulir Pending', value: pendingForms, color: 'bg-yellow-500' },
    { label: 'Pengumuman Aktif', value: activeAnnouncements, color: 'bg-purple-500' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manajemen Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`w-12 h-12 rounded-full ${stat.color} flex items-center justify-center text-white font-bold`}>
                {stat.value}
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Aksi Cepat</h2>
          <div className="space-y-2">
            <a href="/manajemen/attendance" className="block px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded">Lihat Monitoring Absensi</a>
            <a href="/manajemen/salary" className="block px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded">Kelola Slip Gaji</a>
            <a href="/manajemen/forms" className="block px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded">Persetujuan Formulir</a>
            <a href="/manajemen/announcement" className="block px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded">Buat Pengumuman</a>
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Pengumuman Terbaru</h2>
          <AnnouncementList />
        </div>
      </div>
    </div>
  )
}

async function AnnouncementList() {
  const announcements = await prisma.announcement.findMany({
    take: 5,
    orderBy: { publishAt: 'desc' },
    include: { creator: { select: { name: true } } },
  })
  if (announcements.length === 0) {
    return <p className="text-gray-500">Belum ada pengumuman.</p>
  }
  return (
    <ul className="space-y-3">
      {announcements.map(a => (
        <li key={a.id} className="border-b pb-2">
          <p className="font-medium">{a.title}</p>
          <p className="text-sm text-gray-600">{new Date(a.publishAt).toLocaleDateString()}</p>
        </li>
      ))}
    </ul>
  )
}
