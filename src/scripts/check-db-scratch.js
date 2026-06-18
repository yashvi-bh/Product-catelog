const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

// Load env variables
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

async function main() {
  try {
    console.log("Connecting to:", MONGODB_URI);
    await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB });
    console.log("Connected!");

    // Register Category and Collection models so population works
    const CategorySchema = new mongoose.Schema({ name: String, slug: String });
    const CollectionSchema = new mongoose.Schema({ name: String, slug: String });
    mongoose.model('Category', CategorySchema);
    mongoose.model('Collection', CollectionSchema);

    // Register Product model with the pre-find hook
    const ProductSchema = new mongoose.Schema({
      name: String,
      category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
      collections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collection' }]
    });

    ProductSchema.pre(/^find/, function(this: any) {
      console.log("Running pre find hook!");
      this.populate([
        { path: 'category' },
        { path: 'collections' }
      ]);
    });

    const ProductModel = mongoose.model('Product', ProductSchema);

    console.log("Querying products...");
    const products = await ProductModel.find({});
    console.log("Success! Found products:", products.length);
    if (products.length > 0) {
      console.log("Sample product:", JSON.stringify(products[0], null, 2));
    }
  } catch (err) {
    console.error("Query failed with error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

main();
