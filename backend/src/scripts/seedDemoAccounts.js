import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Admin } from '../modules/admins/model/Admin.model.js';
import { Manager } from '../modules/manager/model/Manager.model.js';
import { User } from '../modules/users/model/User.model.js';
import { generateId } from '../utils/generateId.js';

/**
 * Non-destructive development-only seed script for demo login accounts.
 * Never deletes, clears, or overwrites existing database records.
 */
async function seedDemoAccounts() {
  if (env.isProd) {
    console.error('Refusing to seed demo accounts in production.');
    process.exit(1);
  }

  if (!env.mongodbUri) {
    console.error('MONGODB_URI is not configured in backend/.env.');
    process.exit(1);
  }

  await connectDatabase();

  // 1. Demo Super Admin
  const existingAdmin = await Admin.findOne({ email: 'admin@pocketmoney.in' });
  if (!existingAdmin) {
    await Admin.create({
      fullName: 'Demo Super Admin',
      email: 'admin@pocketmoney.in',
      mobile: '9999999991',
      passwordHash: await bcrypt.hash('Admin@12345', 12),
      status: 'ACTIVE',
    });
    console.log('Created demo Super Admin: admin@pocketmoney.in');
  } else {
    console.log('Demo Super Admin already exists.');
  }

  // 2. Demo Single Common Manager (respects single-manager rule)
  const managerCount = await Manager.countDocuments();
  if (managerCount === 0) {
    await Manager.create({
      singletonKey: 'SINGLE_COMMON_MANAGER',
      fullName: 'Demo Common Manager',
      email: 'manager@pocketmoney.in',
      mobile: '9999999992',
      passwordHash: await bcrypt.hash('Manager@12345', 12),
      status: 'ACTIVE',
    });
    console.log('Created demo Single Common Manager: manager@pocketmoney.in');
  } else {
    console.log('A Common Manager account already exists (single-manager rule preserved).');
  }

  // 3. Demo User (OTP verified)
  const existingUser = await User.findOne({ email: 'user@pocketmoney.in' });
  if (!existingUser) {
    await User.create({
      fullName: 'Demo User',
      email: 'user@pocketmoney.in',
      mobile: '9999999993',
      passwordHash: await bcrypt.hash('User@12345', 12),
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      pincode: '411001',
      ownReferralCode: generateId('REF'),
      termsAccepted: true,
      termsAcceptedAt: new Date(),
      isOtpVerified: true,
      status: 'ACTIVE',
    });
    console.log('Created demo User: user@pocketmoney.in');
  } else {
    console.log('Demo User already exists.');
  }

  await disconnectDatabase();
}

seedDemoAccounts().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await disconnectDatabase();
  process.exit(1);
});
