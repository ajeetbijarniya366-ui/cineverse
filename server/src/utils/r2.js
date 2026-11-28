import { randomUUID } from 'node:crypto';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const REQUIRED_ENV = [
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET',
  'R2_PUBLIC_BASE_URL',
];

export const MAX_DIRECT_UPLOAD_MB = Number(process.env.MAX_DIRECT_UPLOAD_MB || 5000);
const SIGNATURE_SECONDS = 6 * 60 * 60;

let client;

export const isR2Configured = () => REQUIRED_ENV.every((key) => Boolean(process.env[key]));

const getClient = () => {
  if (!client && isR2Configured()) {
    client = new S3Client({
      region: 'auto',
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return client;
};

const cleanBase = (value) => String(value || '').replace(/\/+$/, '');

const encodeKey = (key) => key.split('/').map((part) => encodeURIComponent(part)).join('/');

const buildKey = (fileName = 'video') => {
  const original = String(fileName).replace(/[^\w.\- ]+/g, '_').slice(-80);
  const extension = original.includes('.') ? `.${original.split('.').pop().toLowerCase()}` : '.mp4';
  return `videos/${Date.now()}-${randomUUID()}${extension}`;
};

// Returns a presigned PUT URL. The browser uploads straight to R2, so large
// files never pass through Render or Atlas.
export const createR2Upload = async ({ fileName, contentType, size }) => {
  if (!isR2Configured()) {
    const error = new Error('Direct upload is not configured. Add Cloudflare R2 credentials to the server environment.');
    error.status = 503;
    throw error;
  }

  const bytes = Number(size);
  if (!Number.isFinite(bytes) || bytes <= 0) {
    const error = new Error('A valid file size is required.');
    error.status = 400;
    throw error;
  }
  if (bytes > MAX_DIRECT_UPLOAD_MB * 1024 * 1024) {
    const error = new Error(`File exceeds the ${MAX_DIRECT_UPLOAD_MB} MB direct upload limit.`);
    error.status = 413;
    throw error;
  }

  const key = buildKey(fileName);
  const finalContentType = contentType || 'video/mp4';
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET,
    Key: key,
    ContentType: finalContentType,
  });

  const uploadUrl = await getSignedUrl(getClient(), command, { expiresIn: SIGNATURE_SECONDS });
  const publicUrl = `${cleanBase(process.env.R2_PUBLIC_BASE_URL)}/${encodeKey(key)}`;

  return {
    method: 'PUT',
    uploadUrl,
    publicUrl,
    key,
    headers: { 'Content-Type': finalContentType },
    expiresIn: SIGNATURE_SECONDS,
  };
};

export const removeR2Object = async (url) => {
  if (!isR2Configured() || typeof url !== 'string') return false;

  const base = new URL(cleanBase(process.env.R2_PUBLIC_BASE_URL));
  let target;
  try {
    target = new URL(url);
  } catch {
    return false;
  }

  const prefix = cleanBase(base.pathname);
  if (target.origin !== base.origin || !target.pathname.startsWith(`${prefix}/`)) return false;

  const key = decodeURIComponent(target.pathname.slice(prefix.length + 1));
  await getClient().send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
  return true;
};
