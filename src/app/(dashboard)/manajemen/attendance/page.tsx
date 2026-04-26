import { prisma } from '@/lib/prisma'

export default async function ManajemenAttendancePage() {
  // Get all karyawan users with today's attendance
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const users = await prisma.user.findMany({
    where: { role: { name: 'karyawan' } },
    include: {
      attendances: {
        where: { checkIn: { gte: todayStart } },
        orderBy: { checkIn: 'desc' },
        take: 1,
      },
    },
    orderBy: { name: 'asc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Monitoring Absensi Karyawan</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">NIK</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-In</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map(u => {
              const todayAtt = u.attendances[0]
              const checkInTime = todayAtt?.checkIn ? new Date(todayAtt.checkIn) : null
              const isLate = checkInTime ? checkInTime.getHours() > 8 || (checkInTime.getHours() === 8 && checkInTime.getMinutes() > 0) : null
              return (
                <tr key={u.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.nik}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {checkInTime ? checkInTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {todayAtt ? (
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isLate ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {isLate ? 'Terlambat' : 'Tepat Waktu'}
                      </span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                        Belum Absen
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
