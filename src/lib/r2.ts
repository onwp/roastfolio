import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

function getEnvOrThrow(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`${key} environment variable is required`);
  return val;
}

let _s3: S3Client | null = null;
let _bucket: string;
let _publicUrl: string;

function getS3() {
  if (!_s3) {
    _s3 = new S3Client({
      region: "auto",
      endpoint: getEnvOrThrow("R2_ENDPOINT"),
      credentials: {
        accessKeyId: getEnvOrThrow("R2_ACCESS_KEY_ID"),
        secretAccessKey: getEnvOrThrow("R2_SECRET_ACCESS_KEY"),
      },
    });
    _bucket = getEnvOrThrow("R2_BUCKET_NAME");
    _publicUrl = getEnvOrThrow("R2_PUBLIC_URL");
  }
  return { s3: _s3, bucket: _bucket, publicUrl: _publicUrl };
}

export async function uploadToR2(
  key: string,
  body: Buffer,
  contentType: string = "image/webp"
): Promise<string> {
  const { s3, bucket, publicUrl } = getS3();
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
  const { s3, bucket } = getS3();
  await s3.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );
}

export function getR2PublicUrl(key: string): string {
  const { publicUrl } = getS3();
  return `${publicUrl}/${key}`;
}
