import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = 'cjdWalker0376' // You should change this password
  const hashedPassword = await hash(password, 12)

  const admin = await prisma.user.create({
    data: {
      email: 'cjd@chrisjdavis.org',
      name: 'Chris J. Davis',
      password: hashedPassword,
      role: 'ADMIN',
    },
  })
}

main()
  .catch(() => {
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 