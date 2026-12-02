import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { parseBytes, parseSeconds } from './units.js';

// MinIO (S3-compatible) — settings from the S3_* variables in backend/.env.
export const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  forcePathStyle: true, // MinIO
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

const Bucket = process.env.S3_BUCKET;

export const fileSizeLimit = parseBytes(process.env.S3_FILE_SIZE_LIMIT, 10 * 1024 ** 2); // default 10MB
const linkExpiration = parseSeconds(process.env.S3_LINK_EXPIRATION, 3600); // default 1h

// Upload a buffer (from multer) with its MIME type.
export function putObject(Key, Body, ContentType) {
  return s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
}

// Delete an object; a missing object is not an error.
export async function deleteObject(Key) {
  try {
    await s3.send(new DeleteObjectCommand({ Bucket, Key }));
  } catch (err) {
    if (err?.name === 'NoSuchKey' || err?.name === 'NotFound' || err?.$metadata?.httpStatusCode === 404) return;
    throw err;
  }
}

// Presigned GET URL, built by the AWS signer (no streaming through the API).
export function signedUrl(Key) {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket, Key }), { expiresIn: linkExpiration });
}
