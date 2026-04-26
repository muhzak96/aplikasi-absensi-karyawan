'use client'

import { useEffect, useState } from 'react'

interface Salary {
  id: number
  period: string
  baseSalary: number
  overtime: number
  total: number
  details: { detailType: string; amount: number; label: string }[]
}

export default function KaryawanSalaryPage() {
  const [salaries, setSalaries] = useState<Salary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/salaries')
      .then(res => res.json())
      .then(data => {
        setSalaries(data.salaries || [])
        setLoading(false)
      })
  }, [])

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Slip Gaji Saya</h1>
      {salaries.length === 0 ? (
        <p>Belum ada data gaji.</p>
      ) : (
        <div className="space-y-6">
          {salaries.map(s => (
            <div key={s.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Periode: {s.period}</h2>
                <span className="text-lg font-bold text-green-600">Total: Rp {s.total.toLocaleString()}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Gaji Pokok</p>
                  <p className="font-medium">Rp {s.baseSalary.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Lembur</p>
                  <p className="font-medium">Rp {s.overtime.toLocaleString()}</p>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="font-medium mb-2">Potongan</h3>
                <ul className="space-y-1 text-sm">
                  {s.details.map((d, i) => (
                    <li key={i} className="flex justify-between">
                      <span>{d.label} ({d.detailType})</span>
                      <span className="text-red-600">- Rp {d.amount.toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
