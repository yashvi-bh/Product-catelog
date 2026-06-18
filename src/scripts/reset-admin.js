const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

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
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

async function main() {
  try {
    console.log("Connecting to:", MONGODB_URI);
    await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB });
    console.log("Connected!");

    // Register User model
    const UserSchema = new mongoose.Schema({
      email: { type: String, unique: true },
      password: { type: String },
      role: { type: String }
    }, { collection: 'users' });
    const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);

    // Delete existing admin user if any
    console.log(`Deleting existing user for ${ADMIN_EMAIL}...`);
    await UserModel.deleteMany({ email: ADMIN_EMAIL.toLowerCase() });

    // Hash the password
    console.log(`Hashing password...`);
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    // Create new admin user
    console.log(`Creating admin user: ${ADMIN_EMAIL} with password: ${ADMIN_PASSWORD}`);
    const newUser = await UserModel.create({
      email: ADMIN_EMAIL.toLowerCase(),
      password: hashedPassword,
      role: 'admin'
    });

    console.log(`Admin user successfully created! ID: ${newUser._id}`);

    // Verify it matches
    const isMatch = await bcrypt.compare(ADMIN_PASSWORD, newUser.password);
    console.log(`Verification: password match is ${isMatch}`);
  } catch (err) {
    console.error("Failed:", err);
  } finally {
    await mongoose.disconnect();
  }
}

main();
