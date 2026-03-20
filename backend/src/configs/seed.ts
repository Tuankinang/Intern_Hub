import { prisma } from './db';

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@internhub.com' },
    update: {},
    create: {
      email: 'admin@internhub.com',
      password: 'hashed_later',
      role: 'ADMIN',
    },
  });
  console.log('✅ Seeded user:', admin);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
