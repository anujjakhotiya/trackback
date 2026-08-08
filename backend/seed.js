// Creates (or resets) a single admin account so you have a way into the
// admin dashboard without opening the database by hand.
//
// Usage: npm run seed

require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@trackback.dev';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'admin12345';

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);

    const admin = await User.findOneAndUpdate(
      { email: ADMIN_EMAIL },
      { name: 'Admin', email: ADMIN_EMAIL, password: hashed, role: 'admin' },
      { upsert: true, new: true }
    );

    console.log('Admin account ready:');
    console.log(`  email:    ${admin.email}`);
    console.log(`  password: ${ADMIN_PASSWORD}`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
  } finally {
    await mongoose.disconnect();
  }
})();
