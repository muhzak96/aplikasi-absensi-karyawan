'use client'

import { useState } from 'react'

export default function KaryawanFormsPage() {
  const [formType, setFormType] = useState('')
  const [notes, setNotes] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    let attachmentPath = null
    if (file) {
      // Simple upload: would need to handle file storage; stub as base64 for now
      const base64 = await toBase64(file)
      attachmentPath = base64 // placeholder
    }

    const res = await fetch('/api/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formType, notes, attachmentPath }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Gagal mengajukan')
    } else {
      setMessage('Formulir berhasil diajukan')
      setFormType('')
      setNotes('')
      setFile(null)
    }
  }

  const toBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Ajukan Formulir</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4 max-w-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700">Jenis Formulir</label>
          <select
            value={formType}
            onChange={e => setFormType(e.target.value)}
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded"
          >
            <option value="">Pilih...</option>
            <option value="sick">Izin Sakit (wajib surat dokter)</option>
            <option value="leave">Cuti</option>
            <option value="overtime">Lembur</option>
            <option value="late">Datang Terlambat</option>
            <option value="other">Lainnya</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Keterangan</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={4}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Lampiran (opsional)</label>
          <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
        </div>
        {message && <p className="text-sm text-red-600">{message}</p>}
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Kirim
        </button>
      </form>
    </div>
  )
}
