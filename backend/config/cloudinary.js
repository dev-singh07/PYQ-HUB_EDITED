// backend/config/cloudinary.js
import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';

const cleanEnv = (val) =>
  typeof val === 'string' ? val.trim().replace(/^["']|["']$/g, '') : '';

const cloudName = cleanEnv(process.env.CLOUDINARY_CLOUD_NAME);
const apiKey    = cleanEnv(process.env.CLOUDINARY_API_KEY);
const apiSecret = cleanEnv(process.env.CLOUDINARY_API_SECRET);

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

/**
 * Safe startup check: logs whether each Cloudinary env var is present
 * and the length of the API secret (never logs the secret itself).
 */
export const verifyCloudinaryConfig = () => {
  const status = {
    CLOUDINARY_CLOUD_NAME: Boolean(cloudName),
    CLOUDINARY_API_KEY: Boolean(apiKey),
    CLOUDINARY_API_SECRET: apiSecret ? `present (length: ${apiSecret.length})` : 'MISSING',
  };

  if (!cloudName || !apiKey || !apiSecret) {
    console.warn('⚠️  Cloudinary config incomplete:', status);
    return false;
  }

  console.log(
    `☁️  Cloudinary configured (cloud: ${cloudName}, key: present, secret length: ${apiSecret.length})`
  );
  return true;
};

export const uploadBuffer = (buffer, opts = {}) =>
  new Promise((resolve, reject) => {
    if (!cloudName || !apiKey || !apiSecret) {
      return reject(new Error('Cloudinary credentials are not configured in environment variables.'));
    }

    const resource_type = opts.resource_type || 'auto';
    const timeoutMs = opts.timeout || 120000;
    const uploadOptions = {
      folder: cleanEnv(opts.folder || process.env.CLOUDINARY_FOLDER) || 'pyqhub',
      resource_type,
      public_id: opts.publicId,
      overwrite: false,
      timeout: timeoutMs,
    };

    // For large buffers (> 10MB), use upload_chunked_stream with 6MB chunks to avoid socket timeouts
    const isLarge = buffer.length > 10 * 1024 * 1024;
    if (isLarge) {
      uploadOptions.chunk_size = 6000000;
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(Object.assign(new Error(`Cloudinary upload timed out after ${timeoutMs}ms`), { http_code: 504 }));
      }
    }, timeoutMs);

    const uploader = isLarge
      ? cloudinary.uploader.upload_chunked_stream.bind(cloudinary.uploader)
      : cloudinary.uploader.upload_stream.bind(cloudinary.uploader);

    const stream = uploader(uploadOptions, (error, result) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (error) return reject(error);
      resolve(result);
    });

    stream.on('error', (err) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      reject(err);
    });

    stream.end(buffer);
  });

export const destroyAsset = async (publicId, resourceType = 'image') => {
  if (!publicId) return;
  try {
    const type = !resourceType || resourceType === 'auto' ? 'image' : resourceType;
    const res = await cloudinary.uploader.destroy(publicId, { resource_type: type });
    if (res?.result === 'not found' && type === 'image') {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
    }
    return res;
  } catch (err) {
    console.warn('Cloudinary destroy failed:', err.message);
  }
};

export default cloudinary;
