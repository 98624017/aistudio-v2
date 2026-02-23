import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create test user with initial credits
  const testUser = await prisma.user.upsert({
    where: { email: 'test@aistudio.local' },
    update: {},
    create: {
      auth0Id: 'auth0|test-user-001',
      email: 'test@aistudio.local',
      name: 'Test User',
      credits: 1000,
      role: 'USER',
    },
  });

  console.log(`Created test user: ${testUser.email} (credits: ${testUser.credits})`);

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@aistudio.local' },
    update: {},
    create: {
      auth0Id: 'auth0|admin-user-001',
      email: 'admin@aistudio.local',
      name: 'Admin',
      credits: 9999,
      role: 'ADMIN',
    },
  });

  console.log(`Created admin user: ${adminUser.email}`);

  // Create initial bonus transaction for test user
  await prisma.transaction.create({
    data: {
      userId: testUser.id,
      type: 'BONUS',
      amount: 1000,
      balance: 1000,
      description: 'Welcome bonus credits',
    },
  });

  console.log('Created welcome bonus transaction');

  // Create sample announcement
  await prisma.announcement.create({
    data: {
      title: 'Welcome to AIStudio!',
      content: 'Explore our 15 AI creation tools. New users get 1000 free credits!',
      type: 'info',
      isActive: true,
    },
  });

  console.log('Created sample announcement');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
