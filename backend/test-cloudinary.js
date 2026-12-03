// backend/test-cloudinary.js
import 'dotenv/config';
import cloudinary, { verifyCloudinaryConfig, uploadBuffer, destroyAsset } from './config/cloudinary.js';

const run = async () => {
  console.log('\n☁️  Cloudinary Isolation Test');
  console.log('==============================');

  const ok = verifyCloudinaryConfig();
  if (!ok) {
    console.error('❌ Missing required Cloudinary environment variables.');
    process.exit(1);
  }

  try {
    const ping = await cloudinary.api.ping();
    console.log('✅ API Ping:', ping.status);
  } catch (err) {
    console.error('❌ API Ping failed:', err.message || err);
    process.exit(1);
  }

  // Minimal 1x1 transparent PNG buffer
  const samplePng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );

  try {
    const uploaded = await uploadBuffer(samplePng, {
      folder: `${process.env.CLOUDINARY_FOLDER || 'pyqhub'}/test`,
      publicId: `test-upload-${Date.now()}`,
      resource_type: 'image',
      timeout: 30000,
    });
    console.log('✅ Upload succeeded:', uploaded.public_id);

    await destroyAsset(uploaded.public_id, 'image');
    console.log('✅ Test asset cleaned up.');
    process.exit(0);
  } catch (err) {
    console.error(`❌ Upload failed (HTTP ${err.http_code || 'unknown'}):`, err.message);
    if (err.http_code === 401) {
      console.error('💡 HINT: 401 Invalid Signature — check CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend/.env.');
    } else if (err.http_code === 403) {
      console.error('💡 HINT: 403 Forbidden — your Cloudinary API key lacks "create" (upload) permissions in Cloudinary Console → Settings → Access Keys.');
    }
    process.exit(1);
  }
};

run();
