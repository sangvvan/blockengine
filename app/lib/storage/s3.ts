import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

let s3Client: S3Client | null = null;

/**
 * Get or create S3 client (ADR-003: S3-compatible storage)
 */
function getS3Client(): S3Client {
  if (!s3Client) {
    const endpoint = process.env.S3_ENDPOINT;
    const accessKey = process.env.S3_ACCESS_KEY;
    const secretKey = process.env.S3_SECRET_KEY;
    const region = process.env.S3_REGION || 'us-east-1';

    if (!endpoint || !accessKey || !secretKey) {
      throw new Error(
        'Missing S3 configuration: S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY'
      );
    }

    s3Client = new S3Client({
      endpoint,
      region,
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      },
      forcePathStyle: true, // Required for MinIO
    });
  }

  return s3Client;
}

/**
 * Validate avatar file before upload
 * Checks MIME type and file size (ADR-003)
 */
export function validateAvatarFile(
  mimeType: string,
  sizeInBytes: number
): { valid: boolean; error?: string } {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSizeBytes = 5 * 1024 * 1024; // 5MB

  if (!allowedMimeTypes.includes(mimeType)) {
    return {
      valid: false,
      error: 'Only JPEG, PNG, and WebP images are allowed',
    };
  }

  if (sizeInBytes > maxSizeBytes) {
    return {
      valid: false,
      error: 'File size must be less than 5MB',
    };
  }

  return { valid: true };
}

/**
 * Get presigned URL for direct S3 upload
 * Expires in 15 minutes per ADR-003
 */
export async function getPresignedUploadUrl(
  userId: string,
  fileExtension: string
): Promise<string> {
  try {
    const client = getS3Client();
    const bucket = process.env.S3_BUCKET;

    if (!bucket) {
      throw new Error('S3_BUCKET environment variable is not set');
    }

    const timestamp = Date.now();
    const key = `avatars/${userId}/${timestamp}.${fileExtension}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const url = await getSignedUrl(client, command, { expiresIn: 900 }); // 15 minutes
    return url;
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    throw error;
  }
}

/**
 * Delete old avatar from S3
 * Safely handles missing files (doesn't fail if file doesn't exist)
 */
export async function deleteOldAvatar(avatarUrl: string): Promise<void> {
  try {
    if (!avatarUrl) {
      return; // No avatar to delete
    }

    const client = getS3Client();
    const bucket = process.env.S3_BUCKET;

    if (!bucket) {
      throw new Error('S3_BUCKET environment variable is not set');
    }

    // Extract key from S3 URL
    const urlObj = new URL(avatarUrl);
    let key = urlObj.pathname;

    // Remove leading slash and bucket name if present
    if (key.startsWith('/')) {
      key = key.substring(1);
    }
    if (key.startsWith(bucket + '/')) {
      key = key.substring(bucket.length + 1);
    }

    const command = new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    await client.send(command);
    console.log(`Deleted old avatar: ${key}`);
  } catch (error) {
    console.error('Error deleting old avatar (non-fatal):', error);
    // Don't throw - this is a cleanup operation
  }
}

/**
 * Get the full S3 URL for an avatar (after upload completes)
 * Constructs a predictable URL path for the uploaded file
 */
export function getAvatarUrl(userId: string, timestamp: number, extension: string): string {
  const bucket = process.env.S3_BUCKET;
  const endpoint = process.env.S3_ENDPOINT;

  if (!bucket || !endpoint) {
    throw new Error('S3 configuration missing');
  }

  const key = `avatars/${userId}/${timestamp}.${extension}`;
  return `${endpoint}/${bucket}/${key}`;
}
