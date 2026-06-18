import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create Admin User
  const passwordToUse = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const hashedPassword = await bcrypt.hash(passwordToUse, 10);
  await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
    },
  });

  // Create Categories
  const catRings = await prisma.category.create({ data: { name: 'Rings', slug: 'rings', icon: '💍' } });
  const catEarrings = await prisma.category.create({ data: { name: 'Earrings', slug: 'earrings', icon: '✨' } });
  const catNecklaces = await prisma.category.create({ data: { name: 'Necklaces', slug: 'necklaces', icon: '📿' } });
  const catBracelets = await prisma.category.create({ data: { name: 'Bracelets', slug: 'bracelets', icon: '✨' } });

  // Create Collections
  const colAntiTarnish = await prisma.collection.create({ data: { name: 'Anti-tarnish', slug: 'anti-tarnish' } });
  const colFest = await prisma.collection.create({ data: { name: 'Fest', slug: 'fest' } });
  const colBridal = await prisma.collection.create({ data: { name: 'Bridal', slug: 'bridal' } });

  // Create Products
  await prisma.product.create({
    data: {
      name: 'Diamond Solitaire Ring',
      description: 'Elegant 18k gold diamond solitaire ring.',
      price: 45000,
      stock: 10,
      sku: 'RNG-001',
      categoryId: catRings.id,
      collections: {
        connect: [{ id: colBridal.id }, { id: colAntiTarnish.id }]
      }
    }
  });

  await prisma.product.create({
    data: {
      name: 'Kundan Choker Set',
      description: 'Traditional kundan choker necklace with matching earrings.',
      price: 12500,
      stock: 5,
      sku: 'NCK-001',
      categoryId: catNecklaces.id,
      collections: {
        connect: [{ id: colFest.id }]
      }
    }
  });

  await prisma.product.create({
    data: {
      name: 'Rose Gold Hoop Earrings',
      description: 'Minimalist rose gold hoop earrings.',
      price: 3500,
      stock: 20,
      sku: 'ERR-001',
      categoryId: catEarrings.id,
      collections: {
        connect: [{ id: colAntiTarnish.id }]
      }
    }
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
