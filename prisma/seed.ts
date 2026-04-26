import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.role.createMany({
    data: [
      { name: 'super_admin', permissions: JSON.stringify({ all: true }) },
      { name: 'manajemen', permissions: JSON.stringify({ attendance: 'read', salary: 'write', forms: 'approve', announcement: 'write' }) },
      { name: 'karyawan', permissions: JSON.stringify({ attendance: 'write', salary: 'read', forms: 'create' }) },
    ],
  })
  console.log('✅ Seeded roles')
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect()
  })
