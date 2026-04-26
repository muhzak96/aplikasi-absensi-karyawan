'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import LogoutButton from './LogoutButton'

export default function Navbar({ user }: { user: { name: string; role: string } }) {
  const pathname = usePathname()

  const navLinks = [
    { href: '/manajemen/dashboard', label: 'Dashboard', roles: ['manajemen', 'super_admin'] },
    { href: '/manajemen/attendance', label: 'Monitoring Absensi', roles: ['manajemen', 'super_admin'] },
    { href: '/manajemen/salary', label: 'Slip Gaji', roles: ['manajemen', 'super_admin'] },
    { href: '/manajemen/forms', label: 'Formulir', roles: ['manajemen', 'super_admin'] },
    { href: '/manajemen/announcement', label: 'Pengumuman', roles: ['manajemen', 'super_admin'] },
    { href: '/karyawan/dashboard', label: 'Dashboard', roles: ['karyawan', 'super_admin'] },
    { href: '/karyawan/attendance', label: 'Absen', roles: ['karyawan', 'super_admin'] },
    { href: '/karyawan/salary', label: 'Slip Gaji', roles: ['karyawan', 'super_admin'] },
    { href: '/karyawan/forms', label: 'Formulir', roles: ['karyawan', 'super_admin'] },
    { href: '/karyawan/announcement', label: 'Notifikasi', roles: ['karyawan', 'super_admin'] },
  ]

  const filteredLinks = user.role === 'super_admin'
    ? navLinks
    : navLinks.filter(link => link.roles.includes(user.role))

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <span className="text-xl font-bold text-gray-800">Attendance System</span>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            {filteredLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  pathname.startsWith(link.href)
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">{user.name} ({user.role})</span>
            <LogoutButton />
          </div>
        </div>
      </div>
    </nav>
  )
}
