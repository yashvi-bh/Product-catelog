/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Manually load environment variables from .env.local
const envPath = path.join(__dirname, '../../.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      }
      process.env[key] = value.trim();
    }
  });
}

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB_NAME || 'product-catalog';

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not defined in .env.local');
  process.exit(1);
}

// Schemas matching the updated application Mongoose schemas
const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    image: { type: String, default: null },
  },
  { timestamps: true }
);

const CollectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    image: { type: String, default: null },
  },
  { timestamps: true }
);

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, required: true, unique: true, uppercase: true },
    image: { type: String, default: null },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    collections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collection' }],
  },
  { timestamps: true }
);

const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
const Collection = mongoose.models.Collection || mongoose.model('Collection', CollectionSchema);
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

const sampleCategories = [
  { name: 'Earring', slug: 'earring', description: 'Beautiful earrings' },
  { name: 'Necklace', slug: 'necklace', description: 'Elegant necklaces' },
  { name: 'Ring', slug: 'ring', description: 'Stunning rings' },
  { name: 'Bracelet', slug: 'bracelet', description: 'Stylish bracelets' },
  { name: 'Pendant', slug: 'pendant', description: 'Pendant necklaces' },
  { name: 'Anklet', slug: 'anklet', description: 'Decorative anklets' },
];

const sampleCollections = [
  { name: 'Anti-Tarnish', slug: 'anti-tarnish', description: 'Treated to resist tarnishing' },
  { name: 'Imitation', slug: 'imitation', description: 'Affordable imitation jewelry' },
  { name: 'Festival Look', slug: 'festival-look', description: 'Perfect for festivals' },
  { name: 'Bridal', slug: 'bridal', description: 'Wedding collection' },
  { name: 'Casual', slug: 'casual', description: 'Everyday wear' },
  { name: 'Traditional', slug: 'traditional', description: 'Traditional designs' },
];

const sampleProductsRaw = [
  {
    name: 'Lotus Blossom Pendant Necklace',
    description: 'A beautifully sculpted sterling silver pendant resembling a blooming lotus flower, accented with a brilliant pink sapphire.',
    price: 21500,
    stock: 7,
    categoryName: 'Pendant',
    collectionNames: ['Anti-Tarnish', 'Casual'],
    sku: 'LTS-PND-01',
    image: null
  },
  {
    name: 'Lotus Petal Stud Earrings',
    description: 'Delicate 18k rose gold earrings shaped like lotus petals. Simple, elegant, and perfect for daily grace.',
    price: 14000,
    stock: 10,
    categoryName: 'Earring',
    collectionNames: ['Casual'],
    sku: 'LTS-EAR-02',
    image: null
  },
  {
    name: 'Lotus Marquise Ring',
    description: 'A stunning statement ring featuring an intricate lotus motif set with a marquise cut pink tourmaline in rose gold.',
    price: 38000,
    stock: 4,
    categoryName: 'Ring',
    collectionNames: ['Festival Look', 'Traditional'],
    sku: 'LTS-RNG-03',
    image: null
  },
  {
    name: 'Classic Gold Chain Necklace',
    description: 'A timeless, high-polish solid 18k yellow gold chain necklace. Exquisite craftsmanship with a sturdy signature lock.',
    price: 45000,
    stock: 8,
    categoryName: 'Necklace',
    collectionNames: ['Traditional', 'Bridal'],
    sku: 'GLD-NCH-01',
    image: null
  },
  {
    name: 'Deluxe Gold Band Ring',
    description: 'A gorgeous classic band crafted in pure 22k yellow gold. Smooth comfort-fit design suitable for daily luxury.',
    price: 18500,
    stock: 12,
    categoryName: 'Ring',
    collectionNames: ['Casual', 'Anti-Tarnish'],
    sku: 'GLD-RNG-02',
    image: null
  },
  {
    name: 'Gold Hoop Earrings',
    description: 'Stunning 14k gold hoops that provide a perfect glowing accent for any ensemble. Light, sleek, and comfortable.',
    price: 24000,
    stock: 6,
    categoryName: 'Earring',
    collectionNames: ['Casual', 'Imitation'],
    sku: 'GLD-EAR-03',
    image: null
  },
  {
    name: 'Modern Silver Band Ring',
    description: 'A sleek sterling silver ring with a minimalist aesthetic. Featuring geometric engraved lines and polished finish.',
    price: 5500,
    stock: 18,
    categoryName: 'Ring',
    collectionNames: ['Casual', 'Anti-Tarnish'],
    sku: 'SLV-RNG-01',
    image: null
  },
  {
    name: 'Silver Pendant Necklace',
    description: 'A beautifully detailed sterling silver teardrop pendant hanging on a delicate cable chain. Modern silver brilliance.',
    price: 8900,
    stock: 14,
    categoryName: 'Pendant',
    collectionNames: ['Casual'],
    sku: 'SLV-PND-02',
    image: null
  },
  {
    name: 'Silver Cuff Bracelet',
    description: 'Handcrafted solid 925 sterling silver cuff bracelet. Adjustable comfort fit with a subtle brushed metal texture.',
    price: 12500,
    stock: 10,
    categoryName: 'Bracelet',
    collectionNames: ['Casual', 'Anti-Tarnish'],
    sku: 'SLV-BRC-03',
    image: null
  },
  {
    name: 'Brilliant Cut engagement Ring',
    description: 'A breathtaking solitaire engagement ring featuring a 1.2 carat round brilliant cut diamond on a white gold band.',
    price: 185000,
    stock: 2,
    categoryName: 'Ring',
    collectionNames: ['Bridal', 'Traditional'],
    sku: 'DMD-RNG-01',
    image: null
  },
  {
    name: 'Diamond Stud Earrings',
    description: 'Exquisite 18k white gold studs set with high-brilliance round cut diamonds. Totaling 0.8 carats of stunning sparkle.',
    price: 95000,
    stock: 4,
    categoryName: 'Earring',
    collectionNames: ['Traditional', 'Bridal'],
    sku: 'DMD-EAR-02',
    image: null
  },
  {
    name: 'Diamond Tennis Bracelet',
    description: 'A luxurious row of round brilliant diamonds meticulously set in 18k white gold. Totaling 5.0 carats of pure luxury.',
    price: 320000,
    stock: 1,
    categoryName: 'Bracelet',
    collectionNames: ['Bridal', 'Traditional'],
    sku: 'DMD-BRC-03',
    image: null
  },
  {
    name: 'Platinum Wedding Band',
    description: 'A pure and enduring platinum band with a polished bevel edge. Resilient, heavy, and extremely premium.',
    price: 65000,
    stock: 5,
    categoryName: 'Ring',
    collectionNames: ['Bridal'],
    sku: 'PLT-RNG-01',
    image: null
  },
  {
    name: 'Platinum Chain Bracelet',
    description: 'A finely crafted platinum link chain bracelet representing modern refined luxury. Finished with a secure signature clasp.',
    price: 88000,
    stock: 3,
    categoryName: 'Bracelet',
    collectionNames: ['Casual', 'Traditional'],
    sku: 'PLT-BRC-02',
    image: null
  },
  {
    name: 'Elegant Pearl Strand Necklace',
    description: 'A beautiful strand of hand-selected freshwater cultured pearls with high luster, finished with a classic gold clasp.',
    price: 35000,
    stock: 6,
    categoryName: 'Necklace',
    collectionNames: ['Traditional', 'Bridal'],
    sku: 'PRL-NCH-01',
    image: null
  },
  {
    name: 'Pearl & Diamond Earrings',
    description: 'Stunning drop earrings featuring pristine South Sea pearls topped with brilliant accent diamonds set in yellow gold.',
    price: 48000,
    stock: 4,
    categoryName: 'Earring',
    collectionNames: ['Traditional', 'Bridal'],
    sku: 'PRL-EAR-02',
    image: null
  }
];

async function seed() {
  try {
    console.log(`Connecting to database: ${MONGODB_DB}...`);
    await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB });
    console.log('Connected to MongoDB!');

    // Clear old data
    console.log('Clearing old categories, collections, and products...');
    await Category.deleteMany({});
    await Collection.deleteMany({});
    await Product.deleteMany({});

    // Seed Categories
    console.log('Inserting categories...');
    const insertedCategories = await Category.insertMany(sampleCategories);
    console.log(`Successfully seeded ${insertedCategories.length} categories.`);

    // Seed Collections
    console.log('Inserting collections...');
    const insertedCollections = await Collection.insertMany(sampleCollections);
    console.log(`Successfully seeded ${insertedCollections.length} collections.`);

    // Create maps of name -> ObjectId
    const categoryMap = {};
    insertedCategories.forEach((cat) => {
      categoryMap[cat.name] = cat._id;
    });

    const collectionMap = {};
    insertedCollections.forEach((coll) => {
      collectionMap[coll.name] = coll._id;
    });

    // Map raw products to referenced products
    const sampleProducts = sampleProductsRaw.map((prod) => {
      const categoryId = categoryMap[prod.categoryName];
      if (!categoryId) {
        throw new Error(`Category not found: ${prod.categoryName}`);
      }

      const collectionIds = (prod.collectionNames || []).map((name) => {
        const id = collectionMap[name];
        if (!id) {
          throw new Error(`Collection not found: ${name}`);
        }
        return id;
      });

      return {
        name: prod.name,
        description: prod.description,
        price: prod.price,
        stock: prod.stock,
        sku: prod.sku,
        image: prod.image,
        category: categoryId,
        collections: collectionIds,
      };
    });

    // Seed Products
    console.log('Inserting products...');
    const insertedProducts = await Product.insertMany(sampleProducts);
    console.log(`Successfully seeded ${insertedProducts.length} products.`);

    console.log('Database seeding completed successfully! ✨');
  } catch (error) {
    console.error('Seeding database failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

seed();
