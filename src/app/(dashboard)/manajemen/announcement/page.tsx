'use client'

import { useEffect, useState } from 'react'

interface Announcement {
  id: number
  title: string
  body: string
  publishAt: string
  expiresAt: string | null
}

export default function ManajemenAnnouncementPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [form, setForm] = useState({ title: '', body: '', publishAt: '', expiresAt: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchAnnouncements = async () => {
      const res = await fetch('/api/announcements')
      const data = await res.json()
      if (res.ok) setAnnouncements(data.announcements)
    }
    fetchAnnouncements()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setForm({ title: '', body: '', publishAt: '', expiresAt: '' })
    setLoading(false)
    // Refetch
    const res = await fetch('/api/announcements')
    const data = await res.json()
    if (res.ok) setAnnouncements(data.announcements)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pengumuman</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Buat Pengumuman</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Judul</label>
              <input
                name="title"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Isi</label>
              <textarea
                name="body"
                value={form.body}
                onChange={e => setForm({ ...form, body: e.target.value })}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Tanggal Terbit</label>
                <input
                  type="datetime-local"
                  name="publishAt"
                  value={form.publishAt}
                  onChange={e => setForm({ ...form, publishAt: e.target.value })}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Kadaluarsa (opsional)</label>
                <input
                  type="datetime-local"
                  name="expiresAt"
                  value={form.expiresAt}
                  onChange={e => setForm({ ...form, expiresAt: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Mengirim...' : 'Buat'}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Daftar Pengumuman</h2>
          {announcements.length === 0 ? (
            <p>Belum ada pengumuman.</p>
          ) : (
            <ul className="space-y-3">
              {announcements.map(a => (
                <li key={a.id} className="border-b pb-2">
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-gray-600">{a.body}</p>
                  <p className="text-xs text-gray-500">
                    Terbit: {new Date(a.publishAt).toLocaleString()} {a.expiresAt ? `| Kadaluarsa: ${new Date(a.expiresAt).toLocaleString()}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
