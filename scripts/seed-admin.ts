import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@streamcontrol.com' },
    update: {},
    create: {
      email: 'admin@streamcontrol.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // Create admin subscription
  await prisma.subscription.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      plan: 'ENTERPRISE',
      status: 'ACTIVE',
      endDate: new Date('2025-12-31'),
    },
  });

  // Create test user
  const testPassword = await bcrypt.hash('password123', 12);
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      password: testPassword,
      role: 'USER',
    },
  });

  // Create test user subscription
  await prisma.subscription.upsert({
    where: { userId: testUser.id },
    update: {},
    create: {
      userId: testUser.id,
      plan: 'PRO',
      status: 'ACTIVE',
      endDate: new Date('2025-12-31'),
    },
  });

  // Create sample graphics for test user
  const sampleGraphics = [
    {
      name: 'Breaking News Lower Third',
      type: 'LOWER_THIRD',
      content: JSON.stringify({
        title: 'BREAKING NEWS',
        subtitle: 'Live Update',
        backgroundColor: '#ff0000',
        textColor: '#ffffff',
        fontSize: 24,
      }),
      userId: testUser.id,
    },
    {
      name: 'Sports Scoreboard',
      type: 'SCOREBOARD',
      content: JSON.stringify({
        team1: 'Team A',
        team2: 'Team B',
        score1: '0',
        score2: '0',
        backgroundColor: '#000000',
        textColor: '#ffffff',
      }),
      userId: testUser.id,
    },
    {
      name: 'News Ticker',
      type: 'TICKER',
      content: JSON.stringify({
        text: 'Welcome to StreamControl Pro - Your professional graphics solution',
        speed: 'medium',
        backgroundColor: '#0000ff',
        textColor: '#ffffff',
      }),
      userId: testUser.id,
    },
  ];

  for (const graphic of sampleGraphics) {
    await prisma.graphic.create({
      data: graphic,
    });
  }

  // Create sample streaming session
  await prisma.streamingSession.create({
    data: {
      title: 'Test Live Stream',
      status: 'OFFLINE',
      userId: testUser.id,
      streamKey: 'test-stream-key',
      serverUrl: 'rtmp://localhost:1935/live',
    },
  });

  // Create sample OBS config
  await prisma.obsConfig.create({
    data: {
      name: 'Local OBS Studio',
      host: 'localhost',
      port: 4455,
      password: 'your-obs-password',
      userId: testUser.id,
      isActive: true,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('🔑 Admin credentials: admin@streamcontrol.com / admin123');
  console.log('🔑 Test credentials: test@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });