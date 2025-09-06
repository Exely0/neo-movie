import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding subscription plans...');

  await prisma.subscriptionPlan.deleteMany();

  const plans = [
    {
      id: 'essentiel',
      name: 'Essentiel',
      price: 5.99,
      description: 'Parfait pour débuter - Qualité 480p, 1 écran',
    },
    {
      id: 'standard', 
      name: 'Standard',
      price: 10.99,
      description: 'Le plus populaire - Qualité 1080p, 2 écrans',
    },
    {
      id: 'premium',
      name: 'Premium', 
      price: 15.99,
      description: 'L\'expérience ultime - Qualité 4K, 4 écrans',
    },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.create({
      data: plan,
    });
    console.log(`✅ Created plan: ${plan.name}`);
  }

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
