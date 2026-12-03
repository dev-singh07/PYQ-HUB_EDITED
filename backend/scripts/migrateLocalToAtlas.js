// backend/scripts/migrateLocalToAtlas.js
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import dns from 'node:dns';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Fix local ISP DNS blocking SRV lookups on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch {
  // Ignore if not supported
}

const LOCAL_URI = process.env.LOCAL_MONGO_URI || 'mongodb://127.0.0.1:27017/pyqhub';
const ATLAS_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

const buildDirectAtlasUri = (srvUri) => {
  if (!srvUri || !srvUri.startsWith('mongodb+srv://')) return srvUri;
  try {
    const match = srvUri.match(/^mongodb\+srv:\/\/([^:]+):([^@]+)@([^/?]+)(?:\/([^?]*))?(?:\?(.*))?$/);
    if (!match) return srvUri;
    const [, user, pass, host, dbName = 'pyqhub'] = match;
    const cleanDb = dbName || 'pyqhub';
    if (host.includes('sbzbffj') || host.includes('sbzbfj')) {
      const shards = [
        'ac-3xvgvxg-shard-00-00.sbzbffj.mongodb.net:27017',
        'ac-3xvgvxg-shard-00-01.sbzbffj.mongodb.net:27017',
        'ac-3xvgvxg-shard-00-02.sbzbffj.mongodb.net:27017',
      ].join(',');
      return `mongodb://${user}:${pass}@${shards}/${cleanDb}?ssl=true&replicaSet=atlas-uv0cbk-shard-0&authSource=admin&retryWrites=true&w=majority`;
    }
    return srvUri;
  } catch {
    return srvUri;
  }
};

async function migrate() {
  console.log('🚀 Starting PyQHub Local-to-Atlas Migration');
  console.log('==========================================');

  if (!ATLAS_URI) {
    throw new Error('ATLAS_URI is missing. Please check backend/.env');
  }

  // 1. Connect to Local MongoDB
  console.log('Connecting to Local MongoDB...');
  const localConn = await mongoose.createConnection(LOCAL_URI, {
    serverSelectionTimeoutMS: 5000,
  }).asPromise();
  console.log('✅ Connected to Local MongoDB.');

  // 2. Connect to Atlas
  console.log('Connecting to MongoDB Atlas...');
  let atlasConn;
  try {
    atlasConn = await mongoose.createConnection(ATLAS_URI, {
      serverSelectionTimeoutMS: 10000,
    }).asPromise();
  } catch (err) {
    console.warn('⚠️  Atlas SRV connect failed, trying direct shard connection…');
    const directUri = buildDirectAtlasUri(ATLAS_URI);
    atlasConn = await mongoose.createConnection(directUri, {
      serverSelectionTimeoutMS: 10000,
    }).asPromise();
  }
  console.log(`✅ Connected to MongoDB Atlas (${atlasConn.host}).`);

  // Collections to migrate
  const localDb = localConn.db;
  const atlasDb = atlasConn.db;

  // ── 3. Migrate Subjects ──────────────────────────────────────────
  console.log('\n--- Migrating Subjects ---');
  const localSubjects = await localDb.collection('subjects').find({}).toArray();
  console.log(`Found ${localSubjects.length} subjects in local database.`);

  if (localSubjects.length > 0) {
    const bulkOps = localSubjects.map((sub) => ({
      replaceOne: {
        filter: { _id: sub._id },
        replacement: sub,
        upsert: true,
      },
    }));
    const res = await atlasDb.collection('subjects').bulkWrite(bulkOps);
    console.log(`✅ Subjects migrated to Atlas: matched ${res.matchedCount}, upserted ${res.upsertedCount}, modified ${res.modifiedCount}`);
  }

  // ── 4. Migrate Users ─────────────────────────────────────────────
  console.log('\n--- Migrating Users ---');
  const localUsers = await localDb.collection('users').find({}).toArray();
  console.log(`Found ${localUsers.length} users in local database.`);

  for (const u of localUsers) {
    const existingAtlasUser = await atlasDb.collection('users').findOne({ email: u.email });

    if (existingAtlasUser && String(existingAtlasUser._id) !== String(u._id)) {
      console.log(`Merging user ${u.email}: replacing Atlas ID ${existingAtlasUser._id} with Local ID ${u._id}`);
      await atlasDb.collection('users').deleteOne({ _id: existingAtlasUser._id });

      const mergedUser = {
        ...u,
        googleId: existingAtlasUser.googleId || u.googleId,
        avatarUrl: existingAtlasUser.avatarUrl || u.avatarUrl,
        isAdmin: u.isAdmin || existingAtlasUser.isAdmin || false,
      };

      await atlasDb.collection('users').replaceOne(
        { _id: u._id },
        mergedUser,
        { upsert: true }
      );
    } else {
      await atlasDb.collection('users').replaceOne(
        { _id: u._id },
        u,
        { upsert: true }
      );
    }
  }

  // Ensure known admin accounts have isAdmin: true
  const adminEmails = [
    'devsingh07.java@gmail.com',
    'devsingh9794485409@gmail.com',
  ];
  await atlasDb.collection('users').updateMany(
    { email: { $in: adminEmails } },
    { $set: { isAdmin: true } }
  );
  console.log(`✅ Ensured admin privileges for: ${adminEmails.join(', ')}`);

  const atlasUserCount = await atlasDb.collection('users').countDocuments();
  console.log(`✅ Atlas total users: ${atlasUserCount}`);

  // ── 5. Migrate Resources ─────────────────────────────────────────
  console.log('\n--- Migrating Resources ---');
  const localResources = await localDb.collection('resources').find({}).toArray();
  console.log(`Found ${localResources.length} resources in local database.`);

  if (localResources.length > 0) {
    const resourceOps = localResources.map((r) => ({
      replaceOne: {
        filter: { _id: r._id },
        replacement: r,
        upsert: true,
      },
    }));
    const res = await atlasDb.collection('resources').bulkWrite(resourceOps);
    console.log(`✅ Resources migrated to Atlas: matched ${res.matchedCount}, upserted ${res.upsertedCount}, modified ${res.modifiedCount}`);
  }

  // ── 6. Verification ──────────────────────────────────────────────
  console.log('\n--- Migration Verification ---');
  const finalSubjects = await atlasDb.collection('subjects').countDocuments();
  const finalResources = await atlasDb.collection('resources').countDocuments();
  const finalUsers = await atlasDb.collection('users').countDocuments();
  const adminUsers = await atlasDb.collection('users').find({ isAdmin: true }, { projection: { email: 1, name: 1, isAdmin: 1 } }).toArray();

  console.log(`Atlas Subjects count:  ${finalSubjects}`);
  console.log(`Atlas Resources count: ${finalResources}`);
  console.log(`Atlas Users count:     ${finalUsers}`);
  console.log(`Atlas Admin users:     ${adminUsers.map(a => a.email).join(', ')}`);

  // Verify sample resource with populated subject
  const sampleResource = await atlasDb.collection('resources').findOne({});
  if (sampleResource) {
    const sub = await atlasDb.collection('subjects').findOne({ _id: sampleResource.subject });
    const user = await atlasDb.collection('users').findOne({ _id: sampleResource.uploadedBy });
    console.log('\nSample Resource Integrity Check:');
    console.log(`  Title:       "${sampleResource.title}"`);
    console.log(`  Type:        ${sampleResource.type}`);
    console.log(`  Subject:     ${sub ? `${sub.name} (${sub.code})` : '⚠️ SUBJECT MISSING'}`);
    console.log(`  Uploaded By: ${user ? `${user.name} (${user.email})` : '⚠️ USER MISSING'}`);
    console.log(`  File Format: ${sampleResource.fileFormat}`);
    console.log(`  Cloudinary:  ${sampleResource.fileUrl ? '✅ fileUrl preserved' : '⚠️ Missing fileUrl'}`);
    console.log(`  Public ID:   ${sampleResource.filePublicId ? '✅ filePublicId preserved' : '⚠️ Missing filePublicId'}`);
  }

  await localConn.close();
  await atlasConn.close();
  console.log('\n🎉 Migration completed successfully!');
}

migrate().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
