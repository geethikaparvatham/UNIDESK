import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

// Secure Admin Account Setup Script (NO public admin registration route exists).
// Pass values via environment variables so passwords are never hardcoded in source code:
//   ADMIN_ID, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_DEPARTMENT, [ADMIN_DESIGNATION], [ADMIN_PHONE], [ADMIN_OFFICE]
async function createAdminAccount() {
  const adminId = String(process.env.ADMIN_ID || '').trim().toUpperCase();
  const name = String(process.env.ADMIN_NAME || '').trim();
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || '');
  const department = String(process.env.ADMIN_DEPARTMENT || 'Campus Operations').trim();
  const designation = String(process.env.ADMIN_DESIGNATION || 'Administrator').trim();
  const phone = String(process.env.ADMIN_PHONE || '').trim();
  const office = String(process.env.ADMIN_OFFICE || '').trim();

  if (!adminId || !name || !email || !password) {
    console.error(
      'Missing required environment variables: ADMIN_ID, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD'
    );
    process.exit(1);
  }
  if (!/^[A-Z0-9-]{3,24}$/.test(adminId)) {
    console.error('Invalid ADMIN_ID format (use 3-24 letters, digits, or hyphens).');
    process.exit(1);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Invalid ADMIN_EMAIL format.');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing in backend/.env.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: 'UniDesk' });
  try {
    const existing = await Admin.findOne({ $or: [{ adminId }, { email }] });
    if (existing) {
      const field = existing.adminId === adminId ? 'adminId' : 'email';
      console.error(`Admin creation aborted: an admin with this ${field} already exists.`);
      process.exitCode = 1;
      return;
    }

    // Password is automatically hashed by AdminSchema pre('save') using bcryptjs
    const admin = await Admin.create({
      adminId,
      name,
      email,
      password,
      department,
      designation,
      phone,
      office,
      role: 'admin',
      status: 'Active',
    });

    console.log(
      `Admin account saved in UniDesk.admins -> ${admin.adminId} (${admin.email}), role: ${admin.role}`
    );
  } finally {
    await mongoose.disconnect();
  }
}

createAdminAccount().catch((err) => {
  console.error(`Failed to create admin account: ${err.message}`);
  process.exit(1);
});
