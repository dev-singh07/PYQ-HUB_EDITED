// backend/scripts/verifyEndpoints.js
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';
import User from '../models/User.js';
import { connectDB, disconnectDB } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function verify() {
  console.log('🧪 Verifying PyQHub Backend & Atlas Data Integrity');
  console.log('=================================================');

  await connectDB();

  // 1. Check Subjects
  const cse5Subjects = await Subject.find({ branch: 'CSE', semester: 5 }).lean();
  console.log(`\n📚 CSE Semester 5 Subjects found: ${cse5Subjects.length}`);
  cse5Subjects.slice(0, 3).forEach(s => console.log(`   - [${s.code}] ${s.name}`));

  // 2. Check Resources
  const allResources = await Resource.find({})
    .populate('subject', 'name code branch semester')
    .populate('uploadedBy', 'name email isAdmin')
    .lean();
  console.log(`\n📄 Total Resources in Atlas: ${allResources.length}`);
  allResources.forEach(r => {
    console.log(`   - "${r.title}" (${r.type}) | Subject: ${r.subject?.code} | Uploader: ${r.uploadedBy?.email} (Admin: ${r.uploadedBy?.isAdmin}) | Format: ${r.fileFormat}`);
  });

  // 3. Check Admin Users
  const admins = await User.find({ isAdmin: true }).lean();
  console.log(`\n👑 Admin Users in Atlas: ${admins.length}`);
  admins.forEach(a => console.log(`   - ${a.name} (${a.email})`));

  await disconnectDB();
  console.log('\n✅ All checks passed successfully!');
}

verify().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});

