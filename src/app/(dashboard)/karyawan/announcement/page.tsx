'use client'

import { useEffect, useState } from 'react'

interface Announcement {
  id: number
  title: string
  body: string
  publishAt: string
  expiresAt: string | null
}

export default function KaryawanAnnouncementPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/announcements')
      .then(res => res.json())
      .then(data => {
        const active = data.announcements.filter((a: Announcement) => {
          const now = new Date()
          const pub = new Date(a.publishAt)
          const exp = a.expiresAt ? new Date(a.expiresAt) : null
          return pub <= now && (!exp || exp >= now)
        })
        setAnnouncements(active)
        setLoading(false)
      })
  }, [])

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pengumuman</h1>
      {announcements.length === 0 ? (
        <p>Tidak ada pengumuman aktif.</p>
      ) : (
        <div className="space-y-4">
          {announcements.map(a => (
            <div key={a.id} className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold">{a.title}</h2>
              <p className="text-gray-700 mt-2">{a.body}</p>
              <p className="text-xs text-gray-500 mt-2">
                Dipublikasikan: {new Date(a.publishAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
