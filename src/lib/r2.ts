import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { env } from "@/lib/env";

type R2Handle = {
  s3: S3Client;
  bucket: string;
  publicUrl: string;
};

let cached: R2Handle | null = null;

function getR2(): R2Handle {
  if (cached) return cached;
  const {
    R2_ENDPOINT,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET_NAME,
    R2_PUBLIC_URL,
  } = env();

  if (
    !R2_ENDPOINT ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET_NAME ||
    !R2_PUBLIC_URL
  ) {
    throw new Error(
      "R2 is not configured: set R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME and R2_PUBLIC_URL"
    );
  }

  cached = {
    s3: new S3Client({
      region: "auto",
      endpoint: R2_ENDPOINT,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    }),
    bucket: R2_BUCKET_NAME,
    publicUrl: R2_PUBLIC_URL,
  };
  return cached;
}

export async function uploadToR2(
  key: string,
  body: Buffer,
  contentType: string = "image/webp"
): Promise<string> {
  const { s3, bucket, publicUrl } = getR2();
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return `${publicUrl}/${key}`;
}

export async function deleteFromR2(key: string): Promise<void> {
  const { s3, bucket } = getR2();
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export function getR2PublicUrl(key: string): string {
  return `${getR2().publicUrl}/${key}`;
}
