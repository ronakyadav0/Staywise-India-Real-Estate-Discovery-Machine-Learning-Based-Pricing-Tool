/**
 * Promote a user to admin by email. Usage:
 *   ADMIN_EMAIL=you@example.com node scripts/promoteAdmin.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function main() {
  const email = process.env.ADMIN_EMAIL;
  if (!email) {
    console.error('Set ADMIN_EMAIL in .env or environment');
    process.exit(1);
  }
  await connectDB();
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase().trim() },
    { role: 'admin' },
    { new: true }
  );
  if (!user) {
    console.error('No user with that email — register first.');
    await mongoose.connection.close();
    process.exit(1);
  }
  console.log('Promoted to admin:', user.email);
  await mongoose.connection.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
