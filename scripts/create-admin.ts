const { PrismaClient } = require('@prisma/client')
const { hash } = require('bcryptjs')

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

  console.log('Admin user created:', admin)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 