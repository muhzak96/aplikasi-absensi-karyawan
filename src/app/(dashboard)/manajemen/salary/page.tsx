import { prisma } from '@/lib/prisma'

export default async function ManajemenSalaryPage() {
  const salaries = await prisma.salary.findMany({
    include: {
      user: { select: { name: true, nik: true } },
      details: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Slip Gaji</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Periode</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Karyawan</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gaji Pokok</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lembur</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Potongan</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {salaries.map(s => {
              const totalDeduction = s.details.reduce((sum, d) => sum + d.amount, 0)
              const net = s.baseSalary + s.overtime - totalDeduction
              return (
                <tr key={s.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{s.period}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {s.user.name} ({s.user.nik})
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Rp {s.baseSalary.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Rp {s.overtime.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Rp {totalDeduction.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">Rp {net.toLocaleString()}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
