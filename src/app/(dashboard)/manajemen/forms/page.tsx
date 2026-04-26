'use client'

import { useEffect, useState } from 'react'

interface Form {
  id: number
  user: { name: string; nik: string }
  formType: string
  formStatus: string
  notes: string | null
  createdAt: string
}

export default function ManajemenFormsPage() {
  const [forms, setForms] = useState<Form[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchForms = async () => {
      const res = await fetch('/api/forms?status=pending')
      const data = await res.json()
      if (res.ok) setForms(data.forms)
      setLoading(false)
    }
    fetchForms()
  }, [])

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    await fetch(`/api/forms/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) })
    // Refetch
    const res = await fetch('/api/forms?status=pending')
    const data = await res.json()
    if (res.ok) setForms(data.forms)
  }

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Persetujuan Formulir</h1>
      {forms.length === 0 ? (
        <p>Tidak ada formulir pending.</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">karyawan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jenis</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Keterangan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {forms.map(f => (
                <tr key={f.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{f.user.name} ({f.user.nik})</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{f.formType}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{f.notes || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(f.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 space-x-2">
                    <button onClick={() => handleAction(f.id, 'approve')} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Setujui</button>
                    <button onClick={() => handleAction(f.id, 'reject')} className="px-3 py-1 bg-red-600 text-white rounded text-sm">Tolak</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
